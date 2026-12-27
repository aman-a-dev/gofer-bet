"use client";

import { useMemo, useState } from "react";
import { IconSearch, IconRefresh } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { GameCard, type GameCardData } from "@/components/games/game-card";

export function GamesBrowser({ games, providers }: { games: GameCardData[]; providers: { code: string; name: string; type: string }[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [provider, setProvider] = useState("ALL");
  const [type, setType] = useState("ALL");

  const types = useMemo(() => ["ALL", ...Array.from(new Set(providers.map((p) => p.type)))], [providers]);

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

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <IconSearch className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search games…" className="pl-9" aria-label="Search games" />
        </div>
        <Button variant="outline" size="icon" onClick={() => router.refresh()} aria-label="Refresh games"><IconRefresh className="size-4" /></Button>
      </div>

      <div className="flex flex-col gap-2">
        <Tabs value={type} onValueChange={(v) => setType(String(v))}>
          <TabsList className="max-w-full overflow-x-auto">
            {types.map((t) => <TabsTrigger key={t} value={t}>{t === "ALL" ? "All types" : t}</TabsTrigger>)}
          </TabsList>
        </Tabs>
        <Tabs value={provider} onValueChange={(v) => setProvider(String(v))}>
          <TabsList className="max-w-full overflow-x-auto">
            <TabsTrigger value="ALL">All providers</TabsTrigger>
            {providers.map((p) => <TabsTrigger key={p.code} value={p.code}>{p.name}</TabsTrigger>)}
          </TabsList>
        </Tabs>
      </div>

      <p className="text-xs text-muted-foreground">{filtered.length} game{filtered.length === 1 ? "" : "s"}</p>

      {filtered.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon"><IconSearch /></EmptyMedia>
            <EmptyTitle>No games found</EmptyTitle>
            <EmptyDescription>Try a different search, or sync the catalogue from the admin panel.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent><Button variant="outline" size="sm" onClick={() => { setQuery(""); setProvider("ALL"); setType("ALL"); }}>Clear filters</Button></EmptyContent>
        </Empty>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((g, i) => <GameCard key={g.id} game={g} index={i} />)}
        </div>
      )}
    </div>
  );
}
