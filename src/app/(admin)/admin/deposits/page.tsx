import { Badge } from "@/components/ui/badge";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listDeposits } from "@/actions/admin";
import { formatETB, formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDepositsPage() {
  const rows = await listDeposits();
  const total = rows.reduce((a, d) => a + d.amount, 0);
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-heading text-xl font-bold">Deposits</h1>
        <p className="text-sm text-muted-foreground">Every links.et-verified receipt that credited a wallet · total {formatETB(total)}</p>
      </div>
      {rows.length === 0 ? (
        <Empty className="border"><EmptyHeader><EmptyTitle>No deposits yet</EmptyTitle><EmptyDescription>Verified Telebirr deposits will be listed here.</EmptyDescription></EmptyHeader></Empty>
      ) : (
        <section className="overflow-hidden rounded-2xl border bg-card">
          <Table>
            <TableCaption>Latest {rows.length} verified deposits.</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Provider</TableHead>
                <TableHead>Receipt</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((d) => (
                <TableRow key={d.id}>
                  <TableCell>
                    <p className="font-bold">{d.user.name}</p>
                    <p className="text-xs text-muted-foreground">{d.user.email}</p>
                  </TableCell>
                  <TableCell><Badge variant="secondary">{d.provider}</Badge></TableCell>
                  <TableCell className="max-w-56 truncate text-xs text-muted-foreground" title={d.referenceaUrl}>{d.referenceaUrl}</TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">{formatDateTime(d.createdAt)}</TableCell>
                  <TableCell className="text-right font-bold text-primary tabular-nums">+{formatETB(d.amount)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      )}
    </div>
  );
}
