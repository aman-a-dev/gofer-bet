"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { IconBallFootball, IconRefresh, IconChevronRight, IconTrophy } from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { listSports, listSportEvents, type SportListItem, type SportEventItem } from "@/actions/sports";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

/**
 * Sportsbook lobby (HZURA Sports read-only feed).
 * NOTE: HZURA Sports is a data feed, not a turnkey sportsbook — there is
 * no bet-placement endpoint. This page lists enabled sports + events and
 * links into the odds view; betting itself is not offered via this API.
 */
export function SportsBrowser() {
  const [sports, setSports] = useState<SportListItem[] | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [events, setEvents] = useState<SportEventItem[] | null>(null);
  const [loadingSports, setLoadingSports] = useState(true);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  const loadSports = useCallback(async () => {
    setLoadingSports(true);
    const res = await listSports();
    setLoadingSports(false);
    if (res.ok) {
      setSports(res.data);
      setError(null);
      if (res.data[0] && !active) setActive(res.data[0].key);
    } else {
      setError(res.error);
      toast.add({ title: "Sports unavailable", description: res.error, type: "error" });
    }
  }, [active]);

  const loadEvents = useCallback(async (key: string) => {
    setEvents(null);
    const res = await listSportEvents(key);
    setLoadingEvents(false);
    if (res.ok) setEvents(res.data);
    else {
      setEvents([]);
      toast.add({ title: "Events unavailable", description: res.error, type: "error" });
    }
  }, []);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void loadSports();
  }, [loadSports]);

  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    (async () => {
      const res = await listSportEvents(active);
      if (cancelled) return;
      if (res.ok) setEvents(res.data);
      else {
        setEvents([]);
        toast.add({ title: "Events unavailable", description: res.error, type: "error" });
      }
      setLoadingEvents(false);
    })();
    return () => { cancelled = true; };
  }, [active]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-xl font-black">Sportsbook</h1>
          <p className="text-sm text-muted-foreground">Live odds feed — pick a sport, then an event to see markets.</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => { void loadSports(); if (active) void loadEvents(active); }} disabled={loadingSports || loadingEvents}>
          <IconRefresh className={cn("mr-1.5 size-4", (loadingSports || loadingEvents) && "animate-spin")} /> Refresh
        </Button>
      </div>

      {loadingSports ? (
        <div className="flex items-center justify-center gap-2 py-16 text-sm font-semibold text-muted-foreground">
          <Spinner className="size-5 text-primary" /> Loading sports…
        </div>
      ) : error || !sports?.length ? (
        <Empty className="border bg-card">
          <EmptyHeader>
            <EmptyMedia variant="icon"><IconBallFootball /></EmptyMedia>
            <EmptyTitle>No sports available</EmptyTitle>
            <EmptyDescription>{error ?? "No sports are enabled on the HZURA account yet. Ask HZURA to enable Sports, then sync from Admin."}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent><Button size="sm" onClick={() => void loadSports()}>Try again</Button></EmptyContent>
        </Empty>
      ) : (
        <>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Sports">
            {sports.map((s) => (
              <button
                key={s.key}
                type="button"
                role="tab"
                aria-selected={active === s.key}
                onClick={() => { setLoadingEvents(true); setActive(s.key); }}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-bold whitespace-nowrap transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95",
                  active === s.key
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/30"
                    : "border bg-card text-muted-foreground hover:border-primary/50 hover:text-primary",
                )}
              >
                <IconBallFootball className="size-4" /> {s.name}
                {s.events > 0 && <span className="tabular-nums opacity-70">{s.events}</span>}
              </button>
            ))}
          </div>

          {loadingEvents ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm font-semibold text-muted-foreground">
              <Spinner className="size-5 text-primary" /> Loading events…
            </div>
          ) : !events?.length ? (
            <Empty className="border bg-card">
              <EmptyHeader>
                <EmptyMedia variant="icon"><IconTrophy /></EmptyMedia>
                <EmptyTitle>No events right now</EmptyTitle>
                <EmptyDescription>There are no upcoming events for this sport. Check back soon or pick another sport.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <motion.ul layout className="flex flex-col gap-2">
              <AnimatePresence mode="popLayout">
                {events.map((ev, i) => (
                  <motion.li
                    key={ev.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2, delay: Math.min(i * 0.03, 0.3) }}
                  >
                    <Link
                      href={`/sports/${encodeURIComponent(active ?? "")}/${encodeURIComponent(ev.id)}`}
                      className="group flex items-center justify-between gap-3 rounded-2xl border bg-card px-4 py-3 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring outline-none"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-bold">{ev.name}</span>
                        <span className="mt-0.5 block text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Event #{ev.id}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        {ev.status && <Badge variant="secondary" className="text-[10px] font-black uppercase">{ev.status}</Badge>}
                        <IconChevronRight className="size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                      </span>
                    </Link>
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ul>
          )}
        </>
      )}
    </div>
  );
}
