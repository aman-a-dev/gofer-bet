import prisma from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { toNumber } from "@/lib/utils";
import { hzuraEnv } from "./env";
import type { HzuraWalletCallback } from "./types";

/**
 * HZURA seamless wallet (operator side). HZURA POSTs JSON to /hzura/wallet
 * for every BALANCE / DEBIT (bet) / CREDIT (win) / ROLLBACK (refund).
 * Contract (.agents/external-api/skill-hzura.md §6.2):
 *  - verify X-Hzura-Signature = hex(HMAC_SHA256(secret, timestamp.rawBody)) first
 *  - answer fast (<3.5s); success = HTTP 200 {balance:"12.50", transaction_id}
 *  - refusal = 4xx {error, message} — insufficient_balance / player_blocked /
 *    player_not_found / invalid_request
 *  - NEVER refuse a CREDIT or ROLLBACK (the win/refund already happened)
 *  - apply each transaction_id once; a repeat returns the stored result
 *  - ROLLBACK refunds the DEBIT named by reference_transaction_id; it may
 *    arrive BEFORE its DEBIT — persist a marker so that DEBIT is then refused
 *  - amounts are decimal strings in major units (ETB: "10.00")
 *  - balance must never go below zero
 */

export interface HzuraWalletOutcome {
  httpStatus: number;
  body: Record<string, unknown>;
}

function ok(balanceMajor: number, transactionId?: string): HzuraWalletOutcome {
  return {
    httpStatus: 200,
    body: {
      balance: balanceMajor.toFixed(2),
      ...(transactionId ? { transaction_id: transactionId } : {}),
    },
  };
}

function refuse(error: string, message: string): HzuraWalletOutcome {
  return { httpStatus: error === "insufficient_balance" ? 402 : 400, body: { error, message } };
}

/** HZURA player_id: User.id sanitised to the launch charset (letters/digits/._-), <=64 chars. */
export function hzuraPlayerIdFor(userId: string): string {
  const clean = userId.replace(/[^A-Za-z0-9._-]/g, "-").slice(0, 64);
  return clean || "player";
}

function parseAmount(raw: unknown): number {
  const n = typeof raw === "string" ? Number(raw) : typeof raw === "number" ? raw : NaN;
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export async function handleHzuraWallet(cb: HzuraWalletCallback): Promise<HzuraWalletOutcome> {
  const env = hzuraEnv();
  const playerId = typeof cb.player_id === "string" ? cb.player_id : "";
  const user = playerId
    ? await prisma.user.findUnique({
        where: { hzuraPlayerId: playerId },
        select: { id: true, balance: true, banned: true, hzuraCurrency: true },
      })
    : null;
  if (!user) return refuse("player_not_found", "Player not found");
  if (cb.currency && cb.currency.toUpperCase() !== (user.hzuraCurrency ?? env.currency).toUpperCase()) {
    return refuse("invalid_request", "Currency mismatch");
  }

  const op = cb.operation;
  if (op === "BALANCE") return ok(toNumber(user.balance));

  const transactionId = typeof cb.transaction_id === "string" ? cb.transaction_id : "";
  const amount = parseAmount(cb.amount);
  if (!transactionId || !["DEBIT", "CREDIT", "ROLLBACK"].includes(op)) {
    return refuse("invalid_request", "Invalid wallet operation");
  }

  try {
    return await prisma.$transaction(async (tx) => {
      const fresh = await tx.user.findUnique({
        where: { id: user.id },
        select: { balance: true, banned: true },
      });
      if (!fresh) return refuse("player_not_found", "Player not found");
      const balanceBefore = toNumber(fresh.balance);

      // Idempotency: same transaction_id again -> original result, no double move.
      const existing = await tx.gameTransaction.findUnique({
        where: { transactionId },
        select: { id: true, balanceAfter: true },
      });
      if (existing) return ok(toNumber(existing.balanceAfter), transactionId);

      const game = cb.game_id
        ? await tx.game.findUnique({ where: { hzuraGameId: cb.game_id }, select: { id: true } })
        : null;
      const record = (type: string, delta: number, reason: string | null) =>
        tx.gameTransaction.create({
          data: {
            userId: user.id,
            gameId: game?.id ?? null,
            hzuraGameId: cb.game_id ?? null,
            transactionId,
            roundId: cb.round_id ?? null,
            type,
            reason,
            rollback: op === "ROLLBACK",
            currency: (cb.currency ?? env.currency).toUpperCase(),
            amount: new Prisma.Decimal(Math.abs(delta)),
            betMoney: new Prisma.Decimal(op === "DEBIT" ? amount : 0),
            winMoney: new Prisma.Decimal(op === "CREDIT" ? amount : 0),
            balanceBefore: new Prisma.Decimal(balanceBefore),
            balanceAfter: new Prisma.Decimal(balanceBefore + delta),
          },
        });

      if (op === "DEBIT") {
        // Rollback-before-debit: this bet was already refunded -> refuse it.
        const refunded = await tx.hzuraRollbackMarker.findUnique({
          where: { transactionId },
          select: { id: true },
        });
        if (refunded) return refuse("invalid_request", "Bet already refunded");
        if (fresh.banned) return refuse("player_blocked", "Player is blocked");
        if (amount > 0 && balanceBefore < amount) {
          return refuse("insufficient_balance", "Balance is too low");
        }
        const after = balanceBefore - amount;
        await record("debit", -amount, cb.reason ?? "BET");
        await tx.user.update({ where: { id: user.id }, data: { balance: new Prisma.Decimal(after) } });
        return ok(after, transactionId);
      }

      if (op === "CREDIT") {
        // Wins always pay out — even after session end / block.
        const after = balanceBefore + amount;
        await record("credit", amount, cb.reason ?? "WIN");
        await tx.user.update({ where: { id: user.id }, data: { balance: new Prisma.Decimal(after) } });
        return ok(after, transactionId);
      }

      // ROLLBACK — refund the referenced DEBIT.
      const refId = typeof cb.reference_transaction_id === "string" ? cb.reference_transaction_id : "";
      const original = refId
        ? await tx.gameTransaction.findUnique({ where: { transactionId: refId }, select: { id: true, type: true, amount: true, userId: true } })
        : null;
      if (!original || original.userId !== user.id || original.type !== "debit") {
        // Debit never applied (or unknown): remember the refund so a late
        // DEBIT with this id is refused, and move no money now.
        if (refId) {
          await tx.hzuraRollbackMarker.upsert({
            where: { transactionId: refId },
            update: {},
            create: { transactionId: refId, userId: user.id, roundId: cb.round_id ?? null },
          });
        }
        return ok(balanceBefore, transactionId);
      }
      const alreadyRefunded = await tx.hzuraRollbackMarker.findUnique({
        where: { transactionId: refId },
        select: { id: true },
      });
      if (alreadyRefunded) return ok(balanceBefore, transactionId);
      const refund = amount > 0 ? amount : toNumber(original.amount);
      const after = balanceBefore + refund;
      await tx.hzuraRollbackMarker.create({
        data: { transactionId: refId, userId: user.id, roundId: cb.round_id ?? null },
      });
      await record("credit", refund, cb.reason ?? "REFUND");
      await tx.user.update({ where: { id: user.id }, data: { balance: new Prisma.Decimal(after) } });
      return ok(after, transactionId);
    });
  } catch (err) {
    console.error("[hzura/wallet]", err);
    return { httpStatus: 500, body: { error: "internal_error", message: "Wallet error" } };
  }
}
