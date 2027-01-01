import prisma from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { toNumber } from "@/lib/utils";
import { csaEnv } from "./env";
import type { CsaWalletResponse, CsaWalletWebhook } from "./types";

/**
 * CSA seamless wallet (operator side). CSA POSTs JSON to /csa/wallet for
 * every balance read / bet / win. Rules from the CSA reference (B.3):
 *  - always answer HTTP 200 JSON {status, balance(minor units)} within 8s
 *  - de-duplicate on transaction_id (a repeat -> OK + current balance)
 *  - branch on `type` only; `reason` is informational, never reject on it
 *  - a credit can arrive with no prior debit (free spins/bonus/jackpots)
 *  - rollback:true applies like a normal movement (credit rollback refunds
 *    a bet; debit rollback reverses a win) — may go negative on debit rollback
 *  - player_id is our User.id (set at launch); currency is fixed ETB (x100)
 *  - unknown player / wrong currency -> {status:"ERROR"}
 */

const MINOR = 100; // ETB has 2 decimals

export function toMinor(major: number): number {
  return Math.round(major * MINOR);
}

function minorToDecimal(minor: number): Prisma.Decimal {
  return new Prisma.Decimal(minor / MINOR);
}

export async function handleCsaWallet(webhook: CsaWalletWebhook): Promise<CsaWalletResponse> {
  const { currency } = csaEnv();
  const user = await prisma.user.findUnique({
    where: { id: webhook.player_id },
    select: { id: true, balance: true, banned: true },
  });
  if (!user) return { status: "ERROR" };
  if (webhook.currency && webhook.currency.toUpperCase() !== currency.toUpperCase()) {
    return { status: "ERROR" };
  }

  const currentMinor = toMinor(toNumber(user.balance));

  if (webhook.type === "balance") {
    return { status: "OK", balance: currentMinor };
  }
  if (webhook.type !== "debit" && webhook.type !== "credit") return { status: "ERROR" };
  if (!webhook.transaction_id) return { status: "ERROR" };

  const amountMinor = Math.max(0, Math.trunc(webhook.amount ?? 0));
  const transactionId = webhook.transaction_id;

  try {
    return await prisma.$transaction(async (tx) => {
      // Idempotency: same transaction_id re-sent -> OK + current balance, never apply twice.
      const existing = await tx.gameTransaction.findUnique({
        where: { transactionId },
        select: { id: true },
      });
      const fresh = await tx.user.findUnique({ where: { id: user.id }, select: { balance: true, banned: true } });
      if (!fresh) return { status: "ERROR" } as CsaWalletResponse;
      const balanceBefore = toNumber(fresh.balance);
      const balanceBeforeMinor = toMinor(balanceBefore);
      if (existing) return { status: "OK", balance: balanceBeforeMinor } as CsaWalletResponse;

      const isDebit = webhook.type === "debit";
      const rollback = webhook.rollback === true;

      // Insufficient funds: refuse a normal debit (not a rollback reversal).
      // Credits always pay out, even for blocked players.
      if (isDebit && !rollback && amountMinor > 0 && balanceBeforeMinor < amountMinor) {
        return { status: "INSUFFICIENT_FUNDS", balance: balanceBeforeMinor } as CsaWalletResponse;
      }

      const deltaMinor = isDebit ? -amountMinor : amountMinor;
      const balanceAfterMinor = balanceBeforeMinor + deltaMinor;
      const balanceAfter = new Prisma.Decimal(balanceAfterMinor / MINOR);

      const game = webhook.game_id
        ? await tx.game.findUnique({ where: { csaGameId: webhook.game_id }, select: { id: true } })
        : null;

      await tx.gameTransaction.create({
        data: {
          userId: user.id,
          gameId: game?.id ?? null,
          csaGameId: webhook.game_id ?? null,
          transactionId,
          roundId: webhook.round_id ?? null,
          type: webhook.type,
          reason: webhook.reason ?? null,
          rollback,
          currency: webhook.currency.toUpperCase(),
          amount: minorToDecimal(amountMinor),
          betMoney: new Prisma.Decimal(isDebit ? amountMinor / MINOR : 0),
          winMoney: new Prisma.Decimal(!isDebit ? amountMinor / MINOR : 0),
          balanceBefore: new Prisma.Decimal(balanceBefore),
          balanceAfter,
        },
      });
      await tx.user.update({ where: { id: user.id }, data: { balance: balanceAfter } });
      return { status: "OK", balance: balanceAfterMinor } as CsaWalletResponse;
    });
  } catch (err) {
    console.error("[csa/wallet]", err);
    return { status: "ERROR" };
  }
}

/** CSA player_id: User.id sanitised to the CSA charset (letters, digits, _ . @ -), <=64 chars. */
export function csaPlayerIdFor(userId: string): string {
  const clean = userId.replace(/[^A-Za-z0-9_.@-]/g, "-").slice(0, 64);
  return clean || "player";
}
