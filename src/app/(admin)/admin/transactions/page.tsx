import { Badge } from "@/components/ui/badge";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listTransactions } from "@/actions/admin";
import { formatETB, formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminTransactionsPage() {
  const rows = await listTransactions();
  const totalBet = rows.reduce((a, r) => a + r.betMoney, 0);
  const totalWin = rows.reduce((a, r) => a + r.winMoney, 0);
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-heading text-xl font-bold">Game transactions</h1>
        <p className="text-sm text-muted-foreground">Seamless wallet ledger · bet {formatETB(totalBet)} · win {formatETB(totalWin)} · GGR {formatETB(Math.max(0, totalBet - totalWin))}</p>
      </div>
      {rows.length === 0 ? (
        <Empty className="border"><EmptyHeader><EmptyTitle>No game activity yet</EmptyTitle><EmptyDescription>Bets and wins from HZURA games will appear here.</EmptyDescription></EmptyHeader></Empty>
      ) : (
        <section className="overflow-hidden rounded-2xl border bg-card">
          <Table>
            <TableCaption>Latest {rows.length} seamless transactions.</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Game</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Bet</TableHead>
                <TableHead className="text-right">Win</TableHead>
                <TableHead className="text-right">Balance after</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((g) => (
                <TableRow key={g.id}>
                  <TableCell>
                    <p className="font-bold">{g.user.name}</p>
                    <p className="text-xs text-muted-foreground">{g.user.email}</p>
                  </TableCell>
                  <TableCell>
                    <p className="font-medium">{g.hzuraGameId ?? "—"}</p>
                    <p className="text-xs text-muted-foreground">{g.reason ?? ""}{g.rollback ? " · rollback" : ""}</p>
                  </TableCell>
                  <TableCell><Badge variant="outline">{g.type}</Badge></TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">{formatDateTime(g.createdAt)}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatETB(g.betMoney)}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatETB(g.winMoney)}</TableCell>
                  <TableCell className="text-right font-bold tabular-nums">{formatETB(g.balanceAfter)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      )}
    </div>
  );
}
