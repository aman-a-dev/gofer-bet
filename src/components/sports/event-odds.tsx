"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { IconArrowLeft, IconRefresh, IconDeviceTv, IconCircleCheck } from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { getSportEvent, requestCricketResult, getCricketResults } from "@/actions/sports";
import type { HzuraEventDetails, HzuraMarket } from "@/lib/hzura";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

interface CricketResultRow {
  marketId: string; marketName: string | null; gtype: string | null;
  status: string; resultType: string | null; resultValue: string | null; declaredAt: string | null;
}

function bestPrice(prices?: { price: number; size: number }[]): string | null {
  if (!prices?.length) return null;
  return prices[0].price.toFixed(2);
}

function MarketCard({ market, sportKey, onResult }: {
  market: HzuraMarket; sportKey: string;
  onResult: (marketId: string) => void;
}) {
  const runners = market.runners ?? [];
  const sections = market.section ?? [];
  const isFancy = ["fancy", "fancy1", "oddeven"].includes((market.gtype ?? "").toLowerCase());
  const marketId = String(market.marketId ?? market.mid ?? "");

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="overflow-hidden rounded-2xl border bg-card shadow-sm"
    >
      <div className="flex items-center justify-between gap-2 border-b bg-muted/50 px-4 py-2.5">
        <h3 className="truncate text-sm font-black">{market.marketName ?? market.gtype ?? "Market"}</h3>
        <div className="flex shrink-0 items-center gap-1.5">
          <Badge variant="secondary" className="text-[10px] font-black uppercase">{market.gtype ?? "market"}</Badge>
          {market.status && (
            <Badge variant={market.status.toLowerCase().includes("open") || market.status.toLowerCase().includes("active") ? "default" : "outline"} className="text-[10px] font-black uppercase">
              {market.status}
            </Badge>
          )}
        </div>
      </div>

      {runners.length > 0 ? (
        <ul className="divide-y">
          {runners.map((r, i) => (
            <li key={String(r.selectionId ?? i)} className="flex items-center justify-between gap-3 px-4 py-2.5">
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold">{r.runnerName ?? `Selection ${i + 1}`}</span>
                {r.status && <span className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">{r.status}</span>}
              </span>
              <span className="flex shrink-0 items-center gap-1.5">
                {bestPrice(r.ex?.availableToBack) && (
                  <span className="rounded-lg bg-primary px-2.5 py-1 text-xs font-black text-primary-foreground tabular-nums" title="Back">
                    {bestPrice(r.ex?.availableToBack)}
                  </span>
                )}
                {bestPrice(r.ex?.availableToLay) && (
                  <span className="rounded-lg bg-accent px-2.5 py-1 text-xs font-black text-accent-foreground tabular-nums" title="Lay">
                    {bestPrice(r.ex?.availableToLay)}
                  </span>
                )}
                {r.price1 != null && (
                  <span className="rounded-lg border px-2.5 py-1 text-xs font-black tabular-nums" title="Bookmaker price">{Number(r.price1).toFixed(2)}</span>
                )}
                {!bestPrice(r.ex?.availableToBack) && !bestPrice(r.ex?.availableToLay) && r.price1 == null && (
                  <span className="text-xs font-semibold text-muted-foreground">—</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      ) : sections.length > 0 ? (
        <ul className="divide-y">
          {sections.map((s, i) => (
            <li key={i} className="flex items-center justify-between gap-3 px-4 py-2.5">
              <span className="min-w-0 truncate text-sm font-bold">{s.nat ?? s.name ?? `Session ${i + 1}`}</span>
              {(s.gstatus ?? s.status) && (
                <Badge variant="secondary" className="shrink-0 text-[10px] font-black uppercase">{s.gstatus ?? s.status}</Badge>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-4 py-3 text-sm text-muted-foreground">No selections available for this market yet.</p>
      )}

      {isFancy && sportKey === "cricket" && marketId && (
        <div className="border-t px-4 py-2.5">
          <Button variant="outline" size="sm" onClick={() => onResult(marketId)}>
            <IconCircleCheck className="mr-1.5 size-4" /> Check result
          </Button>
        </div>
      )}
    </motion.section>
  );
}

export function EventOdds({ sportKey, eventId }: { sportKey: string; eventId: string }) {
  const [details, setDetails] = useState<HzuraEventDetails | null>(null);
  const [tvUrl, setTvUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<CricketResultRow[]>([]);
  const started = useRef(false);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await getSportEvent(sportKey, eventId);
    setLoading(false);
    if (res.ok) {
      setDetails(res.data.details);
      setTvUrl(res.data.tvUrl);
      setError(null);
    } else {
      setError(res.error);
      toast.add({ title: "Event unavailable", description: res.error, type: "error" });
    }
  }, [sportKey, eventId]);

  const checkResult = useCallback(async (marketId: string) => {
    const req = await requestCricketResult(eventId, marketId);
    if (!req.ok) {
      toast.add({ title: req.error, type: "error" });
      return;
    }
    const res = await getCricketResults(eventId);
    if (res.ok) {
      setResults(res.data.results);
      toast.add({ title: "Result requested", description: "Poll again in a moment — declared results can be corrected.", type: "success" });
    }
  }, [eventId]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void load();
  }, [load]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <Link href="/sports" className="rounded-full border bg-card p-2 transition hover:border-primary/50 hover:text-primary" aria-label="Back to sports">
            <IconArrowLeft className="size-4" />
          </Link>
          <div className="min-w-0">
            <h1 className="truncate font-heading text-lg font-black">{details?.event.ename ?? `Event ${eventId}`}</h1>
            <p className="text-[11px] font-bold tracking-wide text-muted-foreground uppercase">{sportKey} · #{eventId}{details?.event.status ? ` · ${details.event.status}` : ""}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {tvUrl && (
            <a href={tvUrl} target="_blank" rel="noreferrer" className={cn("inline-flex h-8 items-center rounded-lg px-3 text-sm font-bold", "bg-primary text-primary-foreground hover:opacity-90")}>
              <IconDeviceTv className="mr-1.5 size-4" /> Watch TV
            </a>
          )}
          <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}>
            <IconRefresh className={cn("mr-1.5 size-4", loading && "animate-spin")} /> Refresh odds
          </Button>
        </div>
      </div>

      <p className="rounded-xl border bg-muted/40 px-3 py-2 text-xs font-semibold text-muted-foreground">
        Odds are a live read-only feed from HZURA. Prices change constantly — refresh before acting. This API has no bet-placement endpoint.
      </p>

      {loading && !details ? (
        <div className="flex items-center justify-center gap-2 py-16 text-sm font-semibold text-muted-foreground">
          <Spinner className="size-5 text-primary" /> Loading odds…
        </div>
      ) : error || !details ? (
        <Empty className="border bg-card">
          <EmptyHeader>
            <EmptyMedia variant="icon"><IconRefresh /></EmptyMedia>
            <EmptyTitle>Odds unavailable</EmptyTitle>
            <EmptyDescription>{error ?? "Please try again."}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent><Button size="sm" onClick={() => void load()}>Retry</Button></EmptyContent>
        </Empty>
      ) : details.odds.length === 0 ? (
        <Empty className="border bg-card">
          <EmptyHeader>
            <EmptyMedia variant="icon"><IconRefresh /></EmptyMedia>
            <EmptyTitle>No markets yet</EmptyTitle>
            <EmptyDescription>Markets for this event are not available yet. Refresh in a moment.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent><Button size="sm" onClick={() => void load()}>Refresh</Button></EmptyContent>
        </Empty>
      ) : (
        <div className="flex flex-col gap-3">
          {details.odds.map((m, i) => (
            <MarketCard key={`${String(m.marketId ?? m.mid ?? i)}-${i}`} market={m} sportKey={sportKey} onResult={(mid) => void checkResult(mid)} />
          ))}
        </div>
      )}

      {results.length > 0 && (
        <section className="rounded-2xl border bg-card p-4">
          <h2 className="font-heading text-sm font-black">Cricket fancy results</h2>
          <ul className="mt-2 divide-y text-sm">
            {results.map((r) => (
              <li key={r.marketId} className="flex items-center justify-between gap-3 py-2">
                <span className="min-w-0 truncate font-semibold">{r.marketName ?? r.marketId}</span>
                <Badge variant={r.status === "declared" ? "default" : "secondary"} className="shrink-0 text-[10px] font-black uppercase">
                  {r.status}{r.resultValue ? ` · ${r.resultValue}` : ""}
                </Badge>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
