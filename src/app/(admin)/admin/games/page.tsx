import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import prisma from "@/lib/prisma";
import { CatalogueSyncButton, SportsSyncButton, GameOnlineToggle } from "@/components/admin/catalogue-manager";

export const dynamic = "force-dynamic";

export default async function AdminGamesPage() {
  const games = await prisma.game.findMany({ orderBy: { name: "asc" }, take: 300, include: { provider: { select: { code: true, name: true } } } });
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-xl font-bold">Games</h1>
          <p className="text-sm text-muted-foreground">Sync the catalogue from HZURA, then toggle maintenance per game.</p>
        </div>
        <div className="flex flex-wrap gap-2"><CatalogueSyncButton /><SportsSyncButton /></div>
      </div>
      {games.length === 0 ? (
        <Empty className="border"><EmptyHeader><EmptyTitle>No games synced</EmptyTitle><EmptyDescription>Run “Sync from HZURA” (needs HZURA_API_KEY) or seed demo games.</EmptyDescription></EmptyHeader></Empty>
      ) : (
        <section className="overflow-hidden rounded-2xl border bg-card">
          <Table>
            <TableCaption>Showing {games.length} synced games. Use the switch to put a game in maintenance.</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Game</TableHead>
                <TableHead>Provider</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Online</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {games.map((g) => (
                <TableRow key={g.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {g.banner ? <Image src={g.banner} alt="" width={64} height={48} className="h-12 w-16 shrink-0 rounded-lg object-cover" unoptimized /> : <span className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-bold">{g.provider.code.slice(0, 2)}</span>}
                      <span className="min-w-0">
                        <span className="block max-w-56 truncate text-sm font-bold">{g.name}</span>
                        <span className="block truncate text-xs text-muted-foreground">{g.hzuraGameId}</span>
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{g.provider.name}</TableCell>
                  <TableCell><Badge variant={g.isOnline ? "default" : "destructive"}>{g.isOnline ? "Online" : "Maintenance"}</Badge></TableCell>
                  <TableCell className="text-right"><GameOnlineToggle game={{ id: g.id, name: g.name, hzuraGameId: g.hzuraGameId, banner: g.banner, isOnline: g.isOnline, providerCode: g.provider.code, providerName: g.provider.name }} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      )}
    </div>
  );
}
