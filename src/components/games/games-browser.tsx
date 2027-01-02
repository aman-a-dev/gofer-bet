"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { IconSearch, IconX, IconDeviceGamepad2 } from "@tabler/icons-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { GameCard, type GameCardData } from "@/components/games/game-card";
import { cn } from "@/lib/utils";

export function GamesBrowser({
  games,
  providers,
}: {
  games: GameCardData[];
  providers: { code: string; name: string; category: string }[];
}) {
  const [query, setQuery] = useState("");
  const [provider, setProvider] = useState("ALL");
  const [category, setCategory] = useState("ALL");

  const categories = useMemo(
    () => ["ALL", ...Array.from(new Set(games.map((g) => (g.category ?? "OTHER").toUpperCase())))],
    [games],
  );

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const g of games) m.set(g.providerCode, (m.get(g.providerCode) ?? 0) + 1);
    return m;
  }, [games]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return games.filter((g) => {
      if (provider !== "ALL" && g.providerCode !== provider) return false;
      if (category !== "ALL" && (g.category ?? "OTHER").toUpperCase() !== category) return false;
      if (q && !`${g.name} ${g.providerCode} ${g.hzuraGameId}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [games, query, provider, category]);

  const chip = (active: boolean) =>
    cn(
      "flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-bold whitespace-nowrap transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95",
      active
        ? "bg-primary text-primary-foreground shadow-md shadow-primary/30"
        : "border bg-card text-muted-foreground hover:border-primary/50 hover:text-primary",
    );

  return (
    <div className="flex flex-col gap-4">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="relative">
        <IconSearch className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-primary" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search games…"
          aria-label="Search games"
          className="h-12 rounded-full border-primary/20 bg-card pr-11 pl-12 text-base shadow-sm focus-visible:border-primary/60"
        />
        {query && (
          <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1.5 text-muted-foreground transition hover:text-primary">
            <IconX className="size-4" />
          </button>
        )}
      </motion.div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h2 className="font-heading text-xl font-black">All Games</h2>
        <span className="rounded-full border bg-secondary px-2.5 py-0.5 text-xs font-bold text-secondary-foreground tabular-nums">{filtered.length}</span>
        <p className="text-xs text-muted-foreground">slots, live, crash &amp; more — tap to play</p>
      </div>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Game category">
        {categories.map((c) => (
          <button key={c} type="button" role="tab" aria-selected={category === c} onClick={() => setCategory(c)} className={chip(category === c)}>
            {c === "ALL" ? "All" : c.charAt(0) + c.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Studio">
        <button type="button" role="tab" aria-selected={provider === "ALL"} onClick={() => setProvider("ALL")} className={chip(provider === "ALL")}>
          All studios <span className="tabular-nums opacity-70">{games.length}</span>
        </button>
        {providers.map((p) => (
          <button key={p.code} type="button" role="tab" aria-selected={provider === p.code} onClick={() => setProvider(p.code)} className={chip(provider === p.code)}>
            <span>{p.name}</span>
            <span className="tabular-nums opacity-70">{counts.get(p.code) ?? 0}</span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Empty className="border bg-card">
          <EmptyHeader>
            <EmptyMedia variant="icon"><IconDeviceGamepad2 /></EmptyMedia>
            <EmptyTitle>No games found</EmptyTitle>
            <EmptyDescription>Try a different search, or sync the catalogue from the admin panel.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" size="sm" onClick={() => { setQuery(""); setProvider("ALL"); setCategory("ALL"); }}>Clear filters</Button>
          </EmptyContent>
        </Empty>
      ) : (
        <motion.div layout className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8">
          <AnimatePresence mode="popLayout">
            {filtered.map((g, i) => (
              <motion.div key={g.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                <GameCard game={g} index={i} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
