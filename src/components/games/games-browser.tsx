"use client";

import { useMemo, useState } from "react";
import { IconSearch, IconX, IconDeviceGamepad2 } from "@tabler/icons-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { GameCard, type GameCardData } from "@/components/games/game-card";
import { cn } from "@/lib/utils";

export function GamesBrowser({ games, providers }: { games: GameCardData[]; providers: { code: string; name: string; type: string }[] }) {
  const [query, setQuery] = useState("");
  const [provider, setProvider] = useState("ALL");
  const [type, setType] = useState("ALL");

  const types = useMemo(() => ["ALL", ...Array.from(new Set(providers.map((p) => p.type)))], [providers]);

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const g of games) m.set(g.providerCode, (m.get(g.providerCode) ?? 0) + 1);
    return m;
  }, [games]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return games.filter((g) => {
      if (provider !== "ALL" && g.providerCode !== provider) return false;
      if (type !== "ALL") {
        const p = providers.find((x) => x.code === g.providerCode);
        if (!p || p.type !== type) return false;
      }
      if (q && !`${g.name} ${g.providerCode} ${g.gameCode}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [games, query, provider, type, providers]);

  const chip = (active: boolean) =>
    cn(
      "flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold whitespace-nowrap transition focus-visible:ring-2 focus-visible:ring-yellow-400 outline-none",
      active ? "bg-yellow-400 text-black shadow" : "border border-white/10 bg-zinc-900 text-zinc-200 hover:border-yellow-400/40 hover:text-yellow-400",
    );

  return (
    <div className="flex flex-col gap-4">
      {/* Search */}
      <div className="relative">
        <IconSearch className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-yellow-400" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search games…"
          aria-label="Search games"
          className="h-13 rounded-2xl border-white/10 bg-zinc-900/90 pr-11 pl-12 text-base text-zinc-100 placeholder:text-zinc-500"
        />
        {query && (
          <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1.5 text-zinc-400 hover:text-yellow-400">
            <IconX className="size-4" />
          </button>
        )}
      </div>

      {/* Heading */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h2 className="font-heading text-xl font-black text-white">All Games</h2>
        <span className="rounded-full border border-white/10 bg-zinc-900 px-2.5 py-0.5 text-xs font-bold text-zinc-300 tabular-nums">{filtered.length}</span>
        <p className="text-xs text-zinc-500">select from popular providers</p>
      </div>

      {/* Type chips */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Game type">
        {types.map((t) => (
          <button key={t} type="button" role="tab" aria-selected={type === t} onClick={() => setType(t)} className={chip(type === t)}>
            {t === "ALL" ? "All" : t}
          </button>
        ))}
      </div>

      {/* Provider chips with counts */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Provider">
        <button type="button" role="tab" aria-selected={provider === "ALL"} onClick={() => setProvider("ALL")} className={chip(provider === "ALL")}>
          All <span className="tabular-nums opacity-70">{games.length}</span>
        </button>
        {providers.map((p) => (
          <button key={p.code} type="button" role="tab" aria-selected={provider === p.code} onClick={() => setProvider(p.code)} className={chip(provider === p.code)}>
            <span className="uppercase">{p.name}</span>
            <span className="tabular-nums opacity-70">{counts.get(p.code) ?? 0}</span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Empty className="border border-white/10 bg-zinc-950">
          <EmptyHeader>
            <EmptyMedia variant="icon"><IconDeviceGamepad2 /></EmptyMedia>
            <EmptyTitle className="text-zinc-100">No games found</EmptyTitle>
            <EmptyDescription>Try a different search, or sync the catalogue from the admin panel.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent><Button variant="outline" size="sm" onClick={() => { setQuery(""); setProvider("ALL"); setType("ALL"); }}>Clear filters</Button></EmptyContent>
        </Empty>
      ) : (
        <div className="grid grid-cols-4 gap-2 sm:gap-3 lg:grid-cols-6">
          {filtered.map((g, i) => <GameCard key={g.id} game={g} index={i} />)}
        </div>
      )}
    </div>
  );
}
