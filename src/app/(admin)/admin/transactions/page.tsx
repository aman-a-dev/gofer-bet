import { Badge } from "@/components/ui/badge";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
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
        <Empty className="border"><EmptyHeader><EmptyTitle>No game activity yet</EmptyTitle><EmptyDescription>Bets and wins from NexusGGR games will appear here.</EmptyDescription></EmptyHeader></Empty>
      ) : (
        <ul className="divide-y rounded-2xl border bg-card">
          {rows.map((g) => (
            <li key={g.id} className="flex flex-wrap items-center gap-3 p-3.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{g.user.name} <span className="font-normal text-muted-foreground">· {g.gameCode}</span></p>
                <p className="truncate text-xs text-muted-foreground">{g.providerCode} · {g.gameType} · {formatDateTime(g.createdAt)}</p>
              </div>
              <Badge variant="outline">{g.txnType}</Badge>
              <span className="text-xs text-muted-foreground">bet {formatETB(g.betMoney)} · win {formatETB(g.winMoney)}</span>
              <span className="text-sm font-bold">{formatETB(g.balanceAfter)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
