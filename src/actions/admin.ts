"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { requireAdmin, serializeUser } from "@/lib/session";
import { getHzura, type HzuraGame } from "@/lib/hzura";
import type { GameCategory } from "@/generated/prisma/enums";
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
    gameSessions: user.gameSessions.map((g) => ({ id: g.id, hzuraGameId: g.hzuraGameId, hzuraSessionId: g.hzuraSessionId, demo: g.demo, launchUrl: g.launchUrl, createdAt: g.createdAt.toISOString() })),
    gameTransactions: user.gameTransactions.map((g) => ({ id: g.id, hzuraGameId: g.hzuraGameId, type: g.type, reason: g.reason, rollback: g.rollback, amount: toNumber(g.amount), betMoney: toNumber(g.betMoney), winMoney: toNumber(g.winMoney), balanceBefore: toNumber(g.balanceBefore), balanceAfter: toNumber(g.balanceAfter), createdAt: g.createdAt.toISOString() })),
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
    id: g.id, hzuraGameId: g.hzuraGameId, type: g.type, reason: g.reason, rollback: g.rollback,
    amount: toNumber(g.amount),
    betMoney: toNumber(g.betMoney), winMoney: toNumber(g.winMoney), balanceBefore: toNumber(g.balanceBefore), balanceAfter: toNumber(g.balanceAfter),
    createdAt: g.createdAt.toISOString(), user: g.user,
  }));
}

/**
 * Map a Hzura game to our lobby buckets. Hzura category ids are exact
 * filter values (SLOT, LIVECASINO, CRASH, ...) and games also carry a
 * "CASINO/SLOT"-style `category` string plus a `categories[]` list.
 */
function hzuraCategoryOf(g: HzuraGame): GameCategory {
  const hay = `${g.category ?? ""} ${(g.categories ?? []).map((c) => `${c.id} ${c.name ?? ""}`).join(" ")}`.toLowerCase();
  if (hay.includes("live")) return "LIVE";
  if (hay.includes("crash")) return "CRASH";
  if (hay.includes("slot")) return "SLOTS";
  if (hay.includes("table") || hay.includes("roulette") || hay.includes("blackjack") || hay.includes("baccarat") || hay.includes("poker")) return "TABLE";
  if (hay.includes("bingo")) return "BINGO";
  if (hay.includes("keno")) return "KENO";
  if (hay.includes("fish")) return "FISHING";
  if (hay.includes("virtual")) return "VIRTUAL";
  if (hay.includes("instant")) return "INSTANT";
  if (hay.includes("sport")) return "SPORTSBOOK";
  return "OTHER";
}

function pickImage(g: HzuraGame, wanted: string[]): string | null {
  const imgs = g.images ?? [];
  for (const w of wanted) {
    const hit = imgs.find((i) => (i.type ?? "").toLowerCase().includes(w));
    if (hit?.url) return hit.url;
  }
  return imgs[0]?.url ?? null;
}

/**
 * Sync the HZURA catalogue: GET /casino/providers -> Provider rows, then
 * paginate GET /casino/games (limit 100) -> Game rows keyed by Hzura id.
 */
export async function syncCatalogue(): Promise<ActionResult<{ providers: number; games: number }>> {
  try {
    await requireAdmin();
    const hzura = getHzura();
    const providersRes = await hzura.providers();
    const providerIdByCode = new Map<string, string>();
    for (const pr of providersRes.data ?? []) {
      const row = await prisma.provider.upsert({
        where: { code: pr.id },
        update: { name: pr.name, logo: pr.image || null },
        create: { code: pr.id, name: pr.name, logo: pr.image || null, isOnline: true },
      });
      providerIdByCode.set(pr.id, row.id);
    }
    let gameCount = 0;
    let page = 1;
    for (;;) {
      const gamesRes = await hzura.games({ page, limit: 100 });
      const list = gamesRes.data ?? [];
      for (const g of list) {
        const providerId = providerIdByCode.get(g.provider_id);
        if (!providerId) continue;
        const devices = (g.supported_devices ?? []).map((d) => d.toLowerCase());
        const data = {
          providerId,
          name: g.name,
          category: hzuraCategoryOf(g) as GameCategory,
          banner: pickImage(g, ["portrait", "vertical"]) ?? pickImage(g, ["landscape", "thumbnail", "main"]),
          bannerLandscape: pickImage(g, ["landscape", "wide", "main"]),
          bannerSquare: pickImage(g, ["square", "icon"]),
          mobile: devices.length === 0 || devices.includes("mobile"),
          demo: !!g.demo_support,
          isNew: (g.popularity_rank ?? 999) < 50,
          featured: (g.popularity_rank ?? 999) < 10,
          rtp: g.rtp != null ? String(g.rtp) : null,
          volatility: g.volatility ?? null,
          popularityRank: g.popularity_rank ?? null,
        };
        await prisma.game.upsert({
          where: { hzuraGameId: g.id },
          update: data,
          create: { hzuraGameId: g.id, ...data },
        });
        gameCount++;
      }
      const totalPages = gamesRes.pagination?.total_pages ?? 1;
      if (page >= totalPages || list.length === 0) break;
      page++;
    }
    // Refresh cached per-provider counts from the DB.
    for (const id of providerIdByCode.values()) {
      const count = await prisma.game.count({ where: { providerId: id } });
      await prisma.provider.update({ where: { id }, data: { gameCount: count } });
    }
    revalidatePath("/admin/games");
    revalidatePath("/admin/providers");
    revalidatePath("/");
    return { ok: true, data: { providers: providersRes.data?.length ?? 0, games: gameCount } };
  } catch (e) {
    console.error("[syncCatalogue]", e);
    return fail("Sync failed. Check HZURA_API_KEY in your environment (and that this server IP is allow-listed).");
  }
}

/**
 * Sync the HZURA Sports feed: GET /sports -> Sport rows, then
 * GET /{sport}/events per sport -> SportEvent cache rows.
 */
export async function syncSports(): Promise<ActionResult<{ sports: number; events: number }>> {
  try {
    await requireAdmin();
    const hzura = getHzura();
    const res = await hzura.sports();
    let eventCount = 0;
    for (const sp of res.sports ?? []) {
      const sport = await prisma.sport.upsert({
        where: { key: sp.key },
        update: { name: sp.name },
        create: { key: sp.key, name: sp.name, isOnline: true },
      });
      let events: Awaited<ReturnType<typeof hzura.sportEvents>> = [];
      try { events = await hzura.sportEvents(sp.key); } catch { events = []; }
      for (const ev of events) {
        if (!ev.gmid) continue;
        await prisma.sportEvent.upsert({
          where: { hzuraEventId: BigInt(ev.gmid) },
          update: { sportId: sport.id, name: ev.ename ?? `Event ${ev.gmid}`, status: ev.status ?? null },
          create: { sportId: sport.id, hzuraEventId: BigInt(ev.gmid), name: ev.ename ?? `Event ${ev.gmid}`, status: ev.status ?? null },
        });
        eventCount++;
      }
    }
    revalidatePath("/sports");
    revalidatePath("/admin/games");
    return { ok: true, data: { sports: res.sports?.length ?? 0, events: eventCount } };
  } catch (e) {
    console.error("[syncSports]", e);
    return fail("Sports sync failed. Check HZURA_API_KEY and that Sports is enabled on your account.");
  }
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
