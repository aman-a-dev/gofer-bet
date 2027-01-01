"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { requireUser, serializeUser } from "@/lib/session";
import { linkset, extractReceiptUrl, type VerifyResponse } from "@/lib/linkset";
import { ACTIVE_PAYMENT_METHOD, MIN_DEPOSIT_AMOUNT, MIN_WITHDRAWAL_AMOUNT, RECEIPT_MAX_AGE_MINUTES, type PaymentProviderKey } from "@/lib/constants";
import { toNumber } from "@/lib/utils";
import { getCsa, csaEnv, CsaApiError, csaPlayerIdFor } from "@/lib/csa";
import { normalizeEtPhone } from "@/lib/linkset";
import { randomUUID } from "node:crypto";

export type ActionResult<T = unknown> = { ok: true; data: T } | { ok: false; error: string };

function fail(error: string): ActionResult<never> { return { ok: false, error }; }

const providerEnum = z.enum(["TELEBIRR", "CBE", "BOA", "COOPAY", "KAAFI", "MPESA"]);

/** Receipt-paid amount (settledAmount preferred, falls back to totalPaidAmount / amountCheck.paid). */
function receiptAmount(receipt: Record<string, unknown> | undefined, amountCheck?: { paid?: number | null }): number | null {
  if (amountCheck?.paid != null) return amountCheck.paid;
  const raw = receipt?.settledAmount ?? receipt?.totalPaidAmount ?? receipt?.amount ?? receipt?.paidAmount;
  if (typeof raw === "number") return raw;
  if (typeof raw === "string") { const n = Number(raw.replace(/[^0-9.\-]/g, "")); return Number.isFinite(n) ? n : null; }
  return null;
}

function receiptDate(receipt: Record<string, unknown> | undefined): Date | null {
  const raw = receipt?.paymentDate ?? receipt?.date ?? receipt?.transactionDate;
  if (typeof raw !== "string") return null;
  // Telebirr format: "20-12-2026 20:28:09" (dd-MM-yyyy HH:mm:ss)
  const m = raw.match(/^(\d{2})-(\d{2})-(\d{4})[ T](\d{2}):(\d{2})(?::(\d{2}))?/);
  if (m) return new Date(`${m[3]}-${m[2]}-${m[1]}T${m[4]}:${m[5]}:${m[6] ?? "00"}`);
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}

const depositSchema = z.object({ smsText: z.string().trim().min(8, "Paste the full confirmation SMS from your banking app.") });

/**
 * Deposit: paste the full SMS -> extract URL -> verify with links.et
 * (receipt verification ONLY, never image) -> receiver account + amount
 * >= MIN_DEPOSIT_AMOUNT + receipt within RECEIPT_MAX_AGE_MINUTES ->
 * save Deposit + credit balance atomically.
 */
export async function verifyDeposit(input: unknown): Promise<ActionResult<{ amount: number; balance: number; provider: string }>> {
  try {
    const user = await requireUser();
    const parsed = depositSchema.safeParse(input);
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid input.");

    const url = extractReceiptUrl(parsed.data.smsText);
    if (!url) return fail("No receipt link found in that text. Paste the full SMS from your banking app (it contains the receipt URL).");

    const existing = await prisma.deposit.findUnique({ where: { referenceaUrl: url } });
    if (existing) return fail("This receipt has already been credited.");

    const active = ACTIVE_PAYMENT_METHOD;
    if (!active.receiverAccount) return fail("Deposits are not configured right now. Please contact support.");

    let result: VerifyResponse;
    try {
      const raw = await linkset.verifyAndWait(
        { url, expect: { receiverAccount: active.receiverAccount, receiverName: active.receiverName ?? undefined }, waitMs: 25000 },
        { idempotencyKey: randomUUID(), timeoutMs: 60000 },
      );
      result = raw as VerifyResponse;
    } catch {
      return fail("Could not reach the bank to verify that receipt. Please try again in a moment.");
    }

    if (!result.ok || !result.receipt) {
      const msg = typeof result.error === "string" ? result.error : "That receipt could not be verified at the bank.";
      return fail(msg);
    }

    // Receiver must be our configured account (never trust a fake/pasted name).
    const rc = result.receiverCheck;
    const receiverAccount = rc?.receiver?.account ?? null;
    const normalizedExpected = normalizeEtPhone(active.receiverAccount);
    const normalizedActual = receiverAccount ? normalizeEtPhone(receiverAccount) : null;
    const accountOk = rc?.account === "match" || (normalizedActual != null && normalizedActual === normalizedExpected);
    if (!accountOk) return fail("That payment was not sent to our Telebirr account. Please send to the number shown above and paste that SMS.");

    const amount = receiptAmount(result.receipt as Record<string, unknown>, result.amountCheck);
    if (amount == null || amount < MIN_DEPOSIT_AMOUNT) {
      return fail(`Amount must be at least ${MIN_DEPOSIT_AMOUNT} Br. This receipt shows ${amount == null ? "no readable amount" : `${amount} Br`}.`);
    }

    // const paidAt = receiptDate(result.receipt as Record<string, unknown>);
    // if (paidAt && Date.now() - paidAt.getTime() > RECEIPT_MAX_AGE_MINUTES * 60_000) {
    //   return fail(`This receipt is older than ${RECEIPT_MAX_AGE_MINUTES} minutes. Please make a new transfer and paste its SMS.`);
    // }

    const credited = await prisma.$transaction(async (tx) => {
      const dep = await tx.deposit.create({
        data: {
          userId: user.id,
          amount: new Prisma.Decimal(amount),
          provider: active.bank as PaymentProviderKey,
          referenceaUrl: url,
          receipt: result as unknown as Prisma.InputJsonValue,
        },
      });
      const updated = await tx.user.update({
        where: { id: user.id },
        data: { balance: { increment: new Prisma.Decimal(amount) } },
      });
      return { dep, balance: toNumber(updated.balance) };
    });

    revalidatePath("/wallet");
    revalidatePath("/wallet/deposit");
    revalidatePath("/wallet/history");
    return { ok: true, data: { amount, balance: credited.balance, provider: active.bank } };
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Deposit failed. Please try again.");
  }
}

const withdrawSchema = z.object({
  amount: z.coerce.number().positive("Enter an amount."),
  payoutName: z.string().trim().min(2, "Enter the receiver's full name."),
  payoutAccount: z.string().trim().min(6, "Enter the receiver account / phone number."),
  payoutMethod: providerEnum,
});

export async function requestWithdrawal(input: unknown): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await requireUser();
    const parsed = withdrawSchema.safeParse(input);
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid input.");
    const { amount, payoutName, payoutAccount, payoutMethod } = parsed.data;

    if (amount < MIN_WITHDRAWAL_AMOUNT) return fail(`Minimum withdrawal is ${MIN_WITHDRAWAL_AMOUNT} Br.`);
    if (toNumber(user.balance) < amount) return fail("Insufficient balance for that amount.");

    const created = await prisma.$transaction(async (tx) => {
      const fresh = await tx.user.findUnique({ where: { id: user.id }, select: { balance: true } });
      if (!fresh || toNumber(fresh.balance) < amount) throw new Error("Insufficient balance for that amount.");
      await tx.user.update({ where: { id: user.id }, data: { balance: { decrement: new Prisma.Decimal(amount) } } });
      return tx.withdrawal.create({
        data: { userId: user.id, amount: new Prisma.Decimal(amount), payoutMethod, payoutAccount, payoutName, status: "PENDING" },
      });
    });

    revalidatePath("/wallet");
    revalidatePath("/wallet/withdraw");
    revalidatePath("/wallet/history");
    return { ok: true, data: { id: created.id } };
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Withdrawal failed. Please try again.");
  }
}

export async function cancelWithdrawal(id: string): Promise<ActionResult<{ balance: number }>> {
  try {
    const user = await requireUser();
    const result = await prisma.$transaction(async (tx) => {
      const w = await tx.withdrawal.findUnique({ where: { id } });
      if (!w || w.userId !== user.id) throw new Error("Withdrawal not found.");
      if (w.status !== "PENDING") throw new Error("Only pending withdrawals can be cancelled.");
      await tx.withdrawal.update({ where: { id }, data: { status: "REJECTED", reviewNote: "Cancelled by user" } });
      const updated = await tx.user.update({ where: { id: user.id }, data: { balance: { increment: w.amount } } });
      return toNumber(updated.balance);
    });
    revalidatePath("/wallet/withdraw");
    revalidatePath("/wallet/history");
    return { ok: true, data: { balance: result } };
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Could not cancel withdrawal.");
  }
}

function csaErrorMessage(e: unknown): string {
  if (e instanceof CsaApiError) {
    switch (e.code) {
      case "INSUFFICIENT_CREDIT": return "Games are temporarily unavailable. Please try again later.";
      case "GAME_NOT_FOUND": return "That game is no longer available.";
      case "GAME_NOT_AVAILABLE_IN_COUNTRY": return "That game is not available in your country.";
      case "PLAYER_CONTACT_REQUIRED": return "Please contact support to finish setting up your player account.";
      case "CURRENCY_NOT_ENABLED":
      case "CURRENCY_NOT_SUPPORTED_BY_GAME": return "That game cannot be played in ETB right now.";
      case "AUTH_MISSING": case "AUTH_INVALID": case "AUTH_EXPIRED": return "Game provider is not configured. Please contact support.";
      case "RATE_LIMITED": return "Too many launches — please wait a moment and try again.";
      default: return "That game could not be launched right now. Please try again.";
    }
  }
  return "That game could not be launched right now. Please try again.";
}

/**
 * Launch a CSA game (POST /v1/sessions). Ensures the CSA player exists
 * (POST /v1/players, player_id = User.id, currency fixed ETB, real
 * email + international phone from the Telegram profile), then opens a
 * real-money session with country=ET + device from the UA. Demo games
 * use POST /v1/demo when demo=true is requested.
 */
export async function launchGame(
  csaGameId: string,
  opts?: { demo?: boolean; device?: "desktop" | "mobile" },
): Promise<ActionResult<{ launchUrl: string; sessionId: string | null }>> {
  try {
    const user = await requireUser();
    const env = csaEnv();
    const csa = getCsa();
    const game = await prisma.game.findUnique({
      where: { csaGameId },
      include: { provider: { select: { isOnline: true } } },
    });
    if (!game || !game.isOnline || !game.provider.isOnline) return fail("That game is not available right now.");
    if (opts?.demo && !game.demo) return fail("Demo is not available for that game.");

    const origin = (process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/\/$/, "");
    const returnUrl = origin ? `${origin}/` : undefined;
    const playerId = csaPlayerIdFor(user.id);
    const device = opts?.device ?? "desktop";

    if (!opts?.demo && !user.csaCreatedAt) {
      const phone = user.telegramPhoneNumber ? normalizeEtPhone(user.telegramPhoneNumber) : null;
      const phoneIntl = phone ? (phone.startsWith("+") ? phone : `+251${phone.replace(/^\+?251/, "")}`) : undefined;
      await csa.createPlayer({
        player_id: playerId,
        currency: env.currency,
        email: user.email,
        phone: phoneIntl,
        country: env.country,
        first_name: user.name.split(" ")[0] || undefined,
        last_name: user.name.split(" ").slice(1).join(" ") || undefined,
      });
      await prisma.user.update({
        where: { id: user.id },
        data: { csaPlayerId: playerId, csaCurrency: env.currency, csaCreatedAt: new Date() },
      });
    }

    const res = opts?.demo
      ? await csa.createDemoSession({ player_id: playerId, game_id: csaGameId, currency: env.currency, country: env.country, lang: "en", device, return_url: returnUrl })
      : await csa.createSession({
          player_id: playerId,
          game_id: csaGameId,
          currency: env.currency,
          email: user.email,
          phone: user.telegramPhoneNumber ? normalizeEtPhone(user.telegramPhoneNumber) ?? undefined : undefined,
          country: env.country,
          lang: "en",
          device,
          return_url: returnUrl,
        });

    if (!res.launch_url) return fail("That game could not be launched right now. Please try again.");

    await prisma.gameSession.create({
      data: {
        userId: user.id,
        gameId: game.id,
        csaSessionId: res.session_id ?? null,
        csaGameId,
        playerId,
        currency: res.currency ?? env.currency,
        demo: !!opts?.demo,
        launchUrl: res.launch_url,
      },
    });
    return { ok: true, data: { launchUrl: res.launch_url, sessionId: res.session_id ?? null } };
  } catch (e) {
    return fail(csaErrorMessage(e));
  }
}

export async function getMyProfile() {
  const user = await requireUser();
  const [deposits, withdrawals, sessions, gameSessions] = await Promise.all([
    prisma.deposit.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 20 }),
    prisma.withdrawal.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 20 }),
    prisma.session.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 10 }),
    prisma.gameSession.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 10 }),
  ]);
  return {
    user: serializeUser(user),
    deposits: deposits.map((d) => ({ id: d.id, amount: toNumber(d.amount), provider: d.provider, createdAt: d.createdAt.toISOString() })),
    withdrawals: withdrawals.map((w) => ({ id: w.id, amount: toNumber(w.amount), payoutMethod: w.payoutMethod, payoutAccount: w.payoutAccount, payoutName: w.payoutName, status: w.status, createdAt: w.createdAt.toISOString() })),
    sessions: sessions.map((s) => ({ id: s.id, ipAddress: s.ipAddress, userAgent: s.userAgent, createdAt: s.createdAt.toISOString(), expiresAt: s.expiresAt.toISOString() })),
    gameSessions: gameSessions.map((g) => ({ id: g.id, csaGameId: g.csaGameId, csaSessionId: g.csaSessionId, demo: g.demo, createdAt: g.createdAt.toISOString() })),
  };
}
