import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import prisma from "@/lib/prisma";
import { CatalogueSyncButton, GameOnlineToggle } from "@/components/admin/catalogue-manager";

export const dynamic = "force-dynamic";

export default async function AdminGamesPage() {
  const games = await prisma.game.findMany({ orderBy: { name: "asc" }, take: 300, include: { provider: { select: { code: true, name: true } } } });
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-xl font-bold">Games</h1>
          <p className="text-sm text-muted-foreground">Sync the catalogue from NexusGGR, then toggle maintenance per game.</p>
        </div>
        <CatalogueSyncButton />
      </div>
      {games.length === 0 ? (
        <Empty className="border"><EmptyHeader><EmptyTitle>No games synced</EmptyTitle><EmptyDescription>Run “Sync from NexusGGR” (needs AGENT_CODE / AGENT_TOKEN) or seed demo games.</EmptyDescription></EmptyHeader></Empty>
      ) : (
        <ul className="divide-y rounded-2xl border bg-card">
          {games.map((g) => (
            <li key={g.id} className="flex items-center gap-3 p-3">
              {g.banner ? <Image src={g.banner} alt="" width={64} height={48} className="h-12 w-16 shrink-0 rounded-lg object-cover" unoptimized /> : <span className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-bold">{g.provider.code.slice(0, 2)}</span>}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{g.name}</p>
                <p className="truncate text-xs text-muted-foreground">{g.provider.name} · {g.gameCode}</p>
              </div>
              <Badge variant={g.isOnline ? "default" : "destructive"}>{g.isOnline ? "Online" : "Maintenance"}</Badge>
              <GameOnlineToggle game={{ id: g.id, name: g.name, gameCode: g.gameCode, banner: g.banner, isOnline: g.isOnline, providerCode: g.provider.code, providerName: g.provider.name }} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
