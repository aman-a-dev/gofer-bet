"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { requireUser } from "@/lib/session";
import { getHzura, HzuraApiError, type HzuraEventDetails, type HzuraMarket } from "@/lib/hzura";
import type { ActionResult } from "@/actions/user";

function fail(error: string): ActionResult<never> { return { ok: false, error }; }

function hzuraMsg(e: unknown, fallback: string): string {
  if (e instanceof HzuraApiError) {
    switch (e.code) {
      case "ip_not_allowed": return "Sports feed is not configured. Please contact support.";
      case "sport_not_allowed": return "That sport is not enabled on this account.";
      case "invalid_sport": return "That sport is not supported.";
      case "event_not_found": return "That event was not found.";
      case "odds_not_found": return "Odds are not available for this event yet.";
      case "tv_unavailable": return "No live stream is available for this match.";
      case "sports_tv_disabled": return "Sports TV is not enabled on this account.";
      case "results_disabled": return "Cricket results are not enabled on this account.";
      case "rate_limited": return "Too many requests — please wait a moment and try again.";
      default: return fallback;
    }
  }
  return fallback;
}

export interface SportListItem { key: string; name: string; events: number }

export async function listSports(): Promise<ActionResult<SportListItem[]>> {
  try {
    await requireUser();
    const hzura = getHzura();
    const res = await hzura.sports();
    const counts = await prisma.sportEvent.groupBy({ by: ["sportId"], _count: { _all: true } });
    const keyById = new Map((await prisma.sport.findMany({ select: { id: true, key: true } })).map((s) => [s.id, s.key]));
    const countByKey = new Map<string, number>();
    for (const c of counts) {
      const k = keyById.get(c.sportId);
      if (k) countByKey.set(k, c._count._all);
    }
    return { ok: true, data: (res.sports ?? []).map((s) => ({ key: s.key, name: s.name, events: countByKey.get(s.key) ?? 0 })) };
  } catch (e) {
    return fail(hzuraMsg(e, "Could not load sports right now."));
  }
}

export interface SportEventItem { id: string; name: string; status: string | null }

export async function listSportEvents(sportKey: string): Promise<ActionResult<SportEventItem[]>> {
  try {
    await requireUser();
    const hzura = getHzura();
    const events = await hzura.sportEvents(sportKey);
    // Refresh the local cache best-effort (pages also read it).
    const sport = await prisma.sport.upsert({
      where: { key: sportKey },
      update: {},
      create: { key: sportKey, name: sportKey },
    }).catch(() => null);
    if (sport) {
      for (const ev of events.slice(0, 200)) {
        if (!ev.gmid) continue;
        await prisma.sportEvent.upsert({
          where: { hzuraEventId: BigInt(ev.gmid) },
          update: { sportId: sport.id, name: ev.ename ?? `Event ${ev.gmid}`, status: ev.status ?? null },
          create: { sportId: sport.id, hzuraEventId: BigInt(ev.gmid), name: ev.ename ?? `Event ${ev.gmid}`, status: ev.status ?? null },
        }).catch(() => undefined);
      }
    }
    return {
      ok: true,
      data: events.map((ev) => ({ id: String(ev.gmid), name: ev.ename ?? `Event ${ev.gmid}`, status: ev.status ?? null })),
    };
  } catch (e) {
    return fail(hzuraMsg(e, "Could not load events right now."));
  }
}

export async function getSportEvent(
  sportKey: string,
  eventId: string,
): Promise<ActionResult<{ details: HzuraEventDetails; tvUrl: string | null }>> {
  try {
    await requireUser();
    const hzura = getHzura();
    const details = await hzura.sportEvent(sportKey, eventId);
    // Cache the latest odds payload + best-effort TV URL.
    let tvUrl: string | null = null;
    try { tvUrl = (await hzura.sportsTv(eventId)).tvUrl ?? null; } catch { tvUrl = null; }
    const gid = BigInt(eventId);
    const existing = await prisma.sportEvent.findUnique({ where: { hzuraEventId: gid }, select: { id: true } });
    if (existing) {
      await prisma.sportEvent.update({
        where: { hzuraEventId: gid },
        data: {
          name: details.event.ename ?? undefined,
          status: details.event.status ?? undefined,
          tvUrl,
          odds: details.odds as unknown as Prisma.InputJsonValue,
          oddsFetchedAt: new Date(),
        },
      }).catch(() => undefined);
    }
    revalidatePath(`/sports/${sportKey}`);
    return { ok: true, data: { details, tvUrl } };
  } catch (e) {
    return fail(hzuraMsg(e, "Could not load this event right now."));
  }
}

/** Cricket fancy markets only (fancy/fancy1/oddeven): request + poll results. */
export async function requestCricketResult(
  eventId: string,
  marketId: string,
): Promise<ActionResult<{ status: string }>> {
  try {
    await requireUser();
    const hzura = getHzura();
    const res = await hzura.requestCricketResult(eventId, marketId);
    await prisma.hzuraCricketResultCache.upsert({
      where: { eventId_marketId: { eventId, marketId } },
      update: { status: res.status },
      create: { eventId, marketId, status: res.status },
    }).catch(() => undefined);
    return { ok: true, data: { status: res.status } };
  } catch (e) {
    return fail(hzuraMsg(e, "Could not request that result."));
  }
}

export async function getCricketResults(eventId: string): Promise<ActionResult<{
  results: { marketId: string; marketName: string | null; gtype: string | null; status: string; resultType: string | null; resultValue: string | null; declaredAt: string | null }[];
}>> {
  try {
    await requireUser();
    const hzura = getHzura();
    const res = await hzura.cricketResults(eventId);
    for (const r of res.results ?? []) {
      await prisma.hzuraCricketResultCache.upsert({
        where: { eventId_marketId: { eventId, marketId: r.marketId } },
        update: {
          marketName: r.marketName ?? null, gtype: r.gtype ?? null, status: r.status,
          resultType: r.result?.type ?? null, resultValue: r.result?.value ?? null,
          declaredAt: r.declaredAt ? new Date(r.declaredAt) : null,
        },
        create: {
          eventId, marketId: r.marketId, marketName: r.marketName ?? null, gtype: r.gtype ?? null,
          status: r.status, resultType: r.result?.type ?? null, resultValue: r.result?.value ?? null,
          declaredAt: r.declaredAt ? new Date(r.declaredAt) : null,
        },
      }).catch(() => undefined);
    }
    return {
      ok: true,
      data: {
        results: (res.results ?? []).map((r) => ({
          marketId: r.marketId, marketName: r.marketName ?? null, gtype: r.gtype ?? null,
          status: r.status, resultType: r.result?.type ?? null, resultValue: r.result?.value ?? null,
          declaredAt: r.declaredAt ?? null,
        })),
      },
    };
  } catch (e) {
    return fail(hzuraMsg(e, "Could not load results."));
  }
}

export type { HzuraMarket };
