"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { requireAdmin, serializeUser } from "@/lib/session";
import { NexusGGR } from "@/lib/nexusggr/nexusggr";
import { toNumber } from "@/lib/utils";
import type { ActionResult } from "@/actions/user";

function fail(error: string): ActionResult<never> { return { ok: false, error }; }

export async function getAdminStats() {
  await requireAdmin();
  const [users, deposits, withdrawals, pending, betAgg, winAgg, providers, games, sessions] = await Promise.all([
    prisma.user.count(),
    prisma.deposit.aggregate({ _sum: { amount: true } }),
    prisma.withdrawal.aggregate({ where: { status: { in: ["PAID", "APPROVED"] } }, _sum: { amount: true } }),
    prisma.withdrawal.count({ where: { status: "PENDING" } }),
    prisma.gameTransaction.aggregate({ _sum: { betMoney: true } }),
    prisma.gameTransaction.aggregate({ _sum: { winMoney: true } }),
    prisma.provider.count(),
    prisma.game.count(),
    prisma.gameSession.count(),
  ]);
  const totalBet = toNumber(betAgg._sum.betMoney);
  const totalWin = toNumber(winAgg._sum.winMoney);
  const ggr = Math.max(0, totalBet - totalWin);
  return {
    users, providers, games, sessions, pendingWithdrawals: pending,
    totalDeposits: toNumber(deposits._sum.amount),
    totalPaidWithdrawals: toNumber(withdrawals._sum.amount),
    totalBet, totalWin, ggr,
    providerShare: ggr * (10 / 100),
    profit: ggr - ggr * (10 / 100),
  };
}

export async function listUsers(query = "") {
  await requireAdmin();
  const q = query.trim();
  const users = await prisma.user.findMany({
    where: q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }, { telegramUsername: { contains: q, mode: "insensitive" } }, { telegramId: q }] } : undefined,
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { _count: { select: { deposits: true, withdrawals: true, gameSessions: true, gameTransactions: true, sessions: true } } },
  });
  return users.map((u) => ({ user: serializeUser(u), counts: u._count }));
}

export async function getUserDetail(userId: string) {
  await requireAdmin();
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      deposits: { orderBy: { createdAt: "desc" }, take: 50 },
      withdrawals: { orderBy: { createdAt: "desc" }, take: 50 },
      gameSessions: { orderBy: { createdAt: "desc" }, take: 50 },
      gameTransactions: { orderBy: { createdAt: "desc" }, take: 50 },
      sessions: { orderBy: { createdAt: "desc" }, take: 20 },
    },
  });
  if (!user) throw new Error("User not found.");
  return {
    user: serializeUser(user),
    deposits: user.deposits.map((d) => ({ id: d.id, amount: toNumber(d.amount), provider: d.provider, referenceaUrl: d.referenceaUrl, creditedAt: d.creditedAt.toISOString(), createdAt: d.createdAt.toISOString() })),
    withdrawals: user.withdrawals.map((w) => ({ id: w.id, amount: toNumber(w.amount), payoutMethod: w.payoutMethod, payoutAccount: w.payoutAccount, payoutName: w.payoutName, status: w.status, reviewNote: w.reviewNote, paidAt: w.paidAt?.toISOString() ?? null, createdAt: w.createdAt.toISOString() })),
    gameSessions: user.gameSessions.map((g) => ({ id: g.id, providerCode: g.providerCode, gameCode: g.gameCode, launchUrl: g.launchUrl, createdAt: g.createdAt.toISOString() })),
    gameTransactions: user.gameTransactions.map((g) => ({ id: g.id, providerCode: g.providerCode, gameCode: g.gameCode, txnType: g.txnType, betMoney: toNumber(g.betMoney), winMoney: toNumber(g.winMoney), balanceBefore: toNumber(g.balanceBefore), balanceAfter: toNumber(g.balanceAfter), createdAt: g.createdAt.toISOString() })),
    sessions: user.sessions.map((s) => ({ id: s.id, ipAddress: s.ipAddress, userAgent: s.userAgent, createdAt: s.createdAt.toISOString(), expiresAt: s.expiresAt.toISOString() })),
  };
}

const banSchema = z.object({ userId: z.string().min(1), banned: z.boolean(), reason: z.string().trim().max(200).optional(), days: z.coerce.number().int().min(0).max(3650).optional() });

export async function setUserBan(input: unknown): Promise<ActionResult<{ banned: boolean }>> {
  try {
    const admin = await requireAdmin();
    const parsed = banSchema.safeParse(input);
    if (!parsed.success) return fail("Invalid input.");
    if (parsed.data.userId === admin.id) return fail("You cannot ban your own account.");
    const expires = parsed.data.banned && parsed.data.days ? new Date(Date.now() + parsed.data.days * 86400000) : null;
    await prisma.user.update({
      where: { id: parsed.data.userId },
      data: { banned: parsed.data.banned, banReason: parsed.data.banned ? (parsed.data.reason || "Banned by admin") : null, banExpires: expires },
    });
    revalidatePath("/admin/users");
    return { ok: true, data: { banned: parsed.data.banned } };
  } catch (e) { return fail(e instanceof Error ? e.message : "Could not update user."); }
}

const balanceSchema = z.object({ userId: z.string().min(1), amount: z.coerce.number().finite(), note: z.string().trim().max(200).optional() });

export async function adjustBalance(input: unknown): Promise<ActionResult<{ balance: number }>> {
  try {
    await requireAdmin();
    const parsed = balanceSchema.safeParse(input);
    if (!parsed.success) return fail("Invalid amount.");
    if (parsed.data.amount === 0) return fail("Enter a non-zero amount.");
    const updated = await prisma.$transaction(async (tx) => {
      const u = await tx.user.findUnique({ where: { id: parsed.data.userId } });
      if (!u) throw new Error("User not found.");
      const next = toNumber(u.balance) + parsed.data.amount;
      if (next < 0) throw new Error("Balance cannot go below zero.");
      return tx.user.update({ where: { id: u.id }, data: { balance: new Prisma.Decimal(next) } });
    });
    revalidatePath("/admin/users");
    return { ok: true, data: { balance: toNumber(updated.balance) } };
  } catch (e) { return fail(e instanceof Error ? e.message : "Could not adjust balance."); }
}

const roleSchema = z.object({ userId: z.string().min(1), role: z.enum(["USER", "ADMIN", "user", "admin"]) });

export async function setUserRole(input: unknown): Promise<ActionResult<{ role: string }>> {
  try {
    const admin = await requireAdmin();
    const parsed = roleSchema.safeParse(input);
    if (!parsed.success) return fail("Invalid role.");
    if (parsed.data.userId === admin.id && parsed.data.role.toUpperCase() !== "ADMIN") return fail("You cannot demote your own account.");
    const role = parsed.data.role.toUpperCase();
    await prisma.user.update({ where: { id: parsed.data.userId }, data: { role } });
    revalidatePath("/admin/users");
    return { ok: true, data: { role } };
  } catch (e) { return fail(e instanceof Error ? e.message : "Could not update role."); }
}

const reviewSchema = z.object({ id: z.string().min(1), status: z.enum(["APPROVED", "REJECTED", "PAID"]), note: z.string().trim().max(300).optional() });

export async function reviewWithdrawal(input: unknown): Promise<ActionResult<{ status: string }>> {
  try {
    const admin = await requireAdmin();
    const parsed = reviewSchema.safeParse(input);
    if (!parsed.success) return fail("Invalid input.");
    const { id, status, note } = parsed.data;

    await prisma.$transaction(async (tx) => {
      const w = await tx.withdrawal.findUnique({ where: { id } });
      if (!w) throw new Error("Withdrawal not found.");
      if (w.status === "PAID") throw new Error("Already paid.");
      if (status === "REJECTED" && w.status === "PENDING") {
        await tx.user.update({ where: { id: w.userId }, data: { balance: { increment: w.amount } } });
      }
      await tx.withdrawal.update({
        where: { id },
        data: { status, reviewedById: admin.id, reviewNote: note || null, paidAt: status === "PAID" ? new Date() : w.paidAt },
      });
    });
    revalidatePath("/admin/withdrawals");
    revalidatePath("/admin");
    return { ok: true, data: { status } };
  } catch (e) { return fail(e instanceof Error ? e.message : "Could not review withdrawal."); }
}

export async function listWithdrawals(status?: string) {
  await requireAdmin();
  const valid = ["PENDING", "APPROVED", "REJECTED", "PAID"];
  const rows = await prisma.withdrawal.findMany({
    where: status && valid.includes(status) ? { status: status as never } : undefined,
    orderBy: { createdAt: "desc" }, take: 150,
    include: { user: { select: { id: true, name: true, email: true, telegramUsername: true } } },
  });
  return rows.map((w) => ({
    id: w.id, amount: toNumber(w.amount), payoutMethod: w.payoutMethod, payoutAccount: w.payoutAccount, payoutName: w.payoutName,
    status: w.status, reviewNote: w.reviewNote, paidAt: w.paidAt?.toISOString() ?? null, createdAt: w.createdAt.toISOString(),
    user: w.user,
  }));
}

export async function listDeposits() {
  await requireAdmin();
  const rows = await prisma.deposit.findMany({ orderBy: { createdAt: "desc" }, take: 150, include: { user: { select: { id: true, name: true, email: true } } } });
  return rows.map((d) => ({ id: d.id, amount: toNumber(d.amount), provider: d.provider, referenceaUrl: d.referenceaUrl, creditedAt: d.creditedAt.toISOString(), createdAt: d.createdAt.toISOString(), user: d.user }));
}

export async function listTransactions() {
  await requireAdmin();
  const rows = await prisma.gameTransaction.findMany({ orderBy: { createdAt: "desc" }, take: 150, include: { user: { select: { id: true, name: true, email: true } } } });
  return rows.map((g) => ({
    id: g.id, providerCode: g.providerCode, gameCode: g.gameCode, gameType: g.gameType, txnType: g.txnType,
    betMoney: toNumber(g.betMoney), winMoney: toNumber(g.winMoney), balanceBefore: toNumber(g.balanceBefore), balanceAfter: toNumber(g.balanceAfter),
    createdAt: g.createdAt.toISOString(), user: g.user,
  }));
}

export async function syncCatalogue(): Promise<ActionResult<{ providers: number; games: number }>> {
  try {
    await requireAdmin();
    const typeMap: Record<string, string> = { slot: "SLOT", live: "LIVE", SB: "SPORTSBOOK", MN: "MINI", FH: "FISH" };
    const res = await NexusGGR.providerList();
    let gameCount = 0;
    for (const p of res.providers ?? []) {
      const type = (typeMap[p.type] ?? "SLOT") as never;
      const provider = await prisma.provider.upsert({
        where: { code: p.code },
        update: { name: p.name, type, isOnline: p.status === 1 },
        create: { code: p.code, name: p.name, type, isOnline: p.status === 1 },
      });
      try {
        const gamesRes = await NexusGGR.gameListV2(p.code).catch(() => NexusGGR.gameList(p.code));
        for (const g of gamesRes.games ?? []) {
          const name = typeof g.game_name === "string" ? g.game_name : (g.game_name?.en ?? Object.values(g.game_name)[0] ?? g.game_code);
          const banners = (g as { banners?: { portrait?: string; landscape?: string } }).banners;
          await prisma.game.upsert({
            where: { providerId_gameCode: { providerId: provider.id, gameCode: g.game_code } },
            update: { name, banner: banners?.portrait ?? g.banner ?? null, bannerLandscape: banners?.landscape ?? null, isOnline: g.status === 1, betLevels: g.bet_levels as never },
            create: { providerId: provider.id, gameCode: g.game_code, name, banner: banners?.portrait ?? g.banner ?? null, bannerLandscape: banners?.landscape ?? null, isOnline: g.status === 1, betLevels: g.bet_levels as never },
          });
          gameCount++;
        }
      } catch { /* provider without a catalogue entry — lobby only */ }
    }
    revalidatePath("/admin/games");
    revalidatePath("/admin/providers");
    revalidatePath("/");
    return { ok: true, data: { providers: res.providers?.length ?? 0, games: gameCount } };
  } catch (e) { return fail(e instanceof Error ? e.message : "Sync failed. Check NEXUS_AGENT_CODE / NEXUS_AGENT_TOKEN / NEXUS_API_ENDPOINT."); }
}

export async function setGameOnline(id: string, isOnline: boolean): Promise<ActionResult<{ isOnline: boolean }>> {
  try {
    await requireAdmin();
    await prisma.game.update({ where: { id }, data: { isOnline } });
    revalidatePath("/admin/games");
    revalidatePath("/");
    return { ok: true, data: { isOnline } };
  } catch (e) { return fail(e instanceof Error ? e.message : "Could not update game."); }
}

export async function setProviderOnline(id: string, isOnline: boolean): Promise<ActionResult<{ isOnline: boolean }>> {
  try {
    await requireAdmin();
    await prisma.provider.update({ where: { id }, data: { isOnline } });
    revalidatePath("/admin/providers");
    revalidatePath("/admin/games");
    revalidatePath("/");
    return { ok: true, data: { isOnline } };
  } catch (e) { return fail(e instanceof Error ? e.message : "Could not update provider."); }
}
