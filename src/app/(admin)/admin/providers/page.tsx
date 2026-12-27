import { Badge } from "@/components/ui/badge";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import prisma from "@/lib/prisma";
import { CatalogueSyncButton, ProviderOnlineToggle } from "@/components/admin/catalogue-manager";

export const dynamic = "force-dynamic";

export default async function AdminProvidersPage() {
  const providers = await prisma.provider.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { games: true } } } });
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-xl font-bold">Providers</h1>
          <p className="text-sm text-muted-foreground">NexusGGR providers mirrored locally. Turning one off hides all its games.</p>
        </div>
        <CatalogueSyncButton />
      </div>
      {providers.length === 0 ? (
        <Empty className="border"><EmptyHeader><EmptyTitle>No providers synced</EmptyTitle><EmptyDescription>Run “Sync from NexusGGR” or seed demo providers.</EmptyDescription></EmptyHeader></Empty>
      ) : (
        <section className="overflow-hidden rounded-2xl border bg-card">
          <Table>
            <TableCaption>{providers.length} providers synced from NexusGGR.</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Provider</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Games</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Online</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {providers.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <p className="font-bold">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.code}</p>
                  </TableCell>
                  <TableCell><Badge variant="secondary">{p.type}</Badge></TableCell>
                  <TableCell className="text-right font-bold tabular-nums">{p._count.games}</TableCell>
                  <TableCell><Badge variant={p.isOnline ? "default" : "destructive"}>{p.isOnline ? "Online" : "Maintenance"}</Badge></TableCell>
                  <TableCell className="text-right"><ProviderOnlineToggle provider={{ id: p.id, code: p.code, name: p.name, type: p.type, isOnline: p.isOnline, gameCount: p._count.games }} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      )}
    </div>
  );
}
