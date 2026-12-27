import prisma from "@/lib/prisma";
import { InsufficientFundsError, type SeamlessWallet } from "@/lib/nexusggr";
import { Prisma } from "@/generated/prisma/client";
import { toNumber } from "@/lib/utils";

/**
 * Seamless wallet backed by User.balance + GameTransaction ledger.
 * - getBalance: resolve user_code (= our User.id, set at launch).
 * - applyTransaction: idempotent on txnId, atomic balance update.
 */
export const seamlessWallet: SeamlessWallet = {
  async getBalance(userCode: string): Promise<number> {
    const user = await prisma.user.findUnique({ where: { id: userCode }, select: { balance: true } });
    return user ? toNumber(user.balance) : 0;
  },

  async applyTransaction({ userCode, userToken, gameType, detail, info }) {
    const bet = Number(detail.bet_money ?? 0);
    const win = Number(detail.win_money ?? 0);
    const txnType = detail.txn_type;

    return prisma.$transaction(async (tx) => {
      // Idempotency: same txn_id re-sent -> return current balance, no double-apply.
      const existing = await tx.gameTransaction.findUnique({ where: { txnId: detail.txn_id } });
      if (existing) {
        const u = await tx.user.findUnique({ where: { id: userCode }, select: { balance: true } });
        return u ? toNumber(u.balance) : 0;
      }

      const user = await tx.user.findUnique({ where: { id: userCode } });
      if (!user) throw new Error("USER_NOT_FOUND");

      const balanceBefore = toNumber(user.balance);
      let balanceAfter = balanceBefore;
      if (txnType === "debit") balanceAfter = balanceBefore - bet;
      else if (txnType === "credit") balanceAfter = balanceBefore + win;
      else if (txnType === "debit_credit") balanceAfter = balanceBefore - bet + win;

      if (balanceAfter < 0) throw new InsufficientFundsError("INSUFFICIENT_USER_FUNDS");

      const game = detail.game_code
        ? await tx.game.findFirst({ where: { gameCode: detail.game_code } })
        : null;
      const session = userToken
        ? await tx.gameSession.findUnique({ where: { userToken } })
        : null;

      await tx.gameTransaction.create({
        data: {
          userId: user.id,
          gameId: game?.id ?? session?.gameId ?? null,
          providerCode: detail.provider_code,
          gameCode: detail.game_code,
          gameType: String(gameType),
          txnType,
          roundType: detail.type,
          roundId: BigInt(Math.trunc(Number(detail.round_id ?? 0))),
          txnId: detail.txn_id,
          txnIdV2: detail.txn_id_v2 ?? null,
          betMoney: new Prisma.Decimal(bet),
          winMoney: new Prisma.Decimal(win),
          balanceBefore: new Prisma.Decimal(balanceBefore),
          balanceAfter: new Prisma.Decimal(balanceAfter),
          isEnd: detail.is_end ?? null,
          info: info === undefined ? undefined : (info as Prisma.InputJsonValue),
          tourId: detail.tour_id ?? null,
          tourRestCount: detail.tour_rest_count ?? null,
          tourTotalWin: detail.tour_total_win != null ? new Prisma.Decimal(detail.tour_total_win) : null,
          tourEnd: detail.tour_end ?? null,
          bonusId: detail.bonus_id ?? null,
          bonusTotalWin: detail.bonus_total_win != null ? new Prisma.Decimal(detail.bonus_total_win) : null,
          bonusEnd: detail.bonus_end ?? null,
        },
      });

      await tx.user.update({ where: { id: user.id }, data: { balance: new Prisma.Decimal(balanceAfter) } });
      return balanceAfter;
    });
  },
};
