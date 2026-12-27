import { IconRefresh } from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { listDeposits } from "@/actions/admin";
import { formatETB, formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDepositsPage() {
  const rows = await listDeposits();
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="font-heading text-xl font-bold">Deposits</h1>
          <p className="text-sm text-muted-foreground">Every links.et-verified receipt that credited a wallet.</p>
        </div>
        <form><Button variant="outline" size="icon" formAction={async () => { "use server"; }} aria-label="Refresh deposits"><IconRefresh className="size-4" /></Button></form>
      </div>

      {rows.length === 0 ? (
        <Empty className="border"><EmptyHeader><EmptyTitle>No deposits yet</EmptyTitle><EmptyDescription>Verified Telebirr deposits will be listed here.</EmptyDescription></EmptyHeader></Empty>
      ) : (
        <ul className="divide-y rounded-2xl border bg-card">
          {rows.map((d) => (
            <li key={d.id} className="flex flex-wrap items-center gap-3 p-3.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{d.user.name} <span className="font-normal text-muted-foreground">· {d.user.email}</span></p>
                <p className="truncate text-xs text-muted-foreground">{formatDateTime(d.createdAt)} · {d.referenceaUrl}</p>
              </div>
              <Badge variant="secondary">{d.provider}</Badge>
              <span className="text-sm font-bold text-primary">+{formatETB(d.amount)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
