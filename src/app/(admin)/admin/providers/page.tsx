import { Badge } from "@/components/ui/badge";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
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
        <ul className="divide-y rounded-2xl border bg-card">
          {providers.map((p) => (
            <li key={p.id} className="flex items-center gap-3 p-3.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{p.name} <span className="font-normal text-muted-foreground">· {p.code}</span></p>
                <p className="text-xs text-muted-foreground">{p._count.games} games</p>
              </div>
              <Badge variant="secondary">{p.type}</Badge>
              <Badge variant={p.isOnline ? "default" : "destructive"}>{p.isOnline ? "Online" : "Maintenance"}</Badge>
              <ProviderOnlineToggle provider={{ id: p.id, code: p.code, name: p.name, type: p.type, isOnline: p.isOnline, gameCount: p._count.games }} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
