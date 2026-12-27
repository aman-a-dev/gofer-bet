import Link from "next/link";
import { IconUsers, IconCash, IconArrowUpRight, IconDeviceGamepad2, IconBuildingStore, IconArrowsExchange, IconChartPie } from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getAdminStats } from "@/actions/admin";
import { formatETB, formatNumber } from "@/lib/utils";
import { GGR } from "@/lib/constants";
import { CatalogueSyncButton } from "@/components/admin/catalogue-manager";
import { ProfitChart } from "@/components/admin/profit-chart";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const s = await getAdminStats();
  const rows = [
    { label: "Users", value: formatNumber(s.users), href: "/admin/users", icon: IconUsers },
    { label: "Pending withdrawals", value: formatNumber(s.pendingWithdrawals), href: "/admin/withdrawals", icon: IconArrowUpRight },
    { label: "Total deposits", value: formatETB(s.totalDeposits), href: "/admin/deposits", icon: IconCash },
    { label: "Paid withdrawals", value: formatETB(s.totalPaidWithdrawals), href: "/admin/withdrawals", icon: IconArrowUpRight },
    { label: "Total bet", value: formatETB(s.totalBet), href: "/admin/transactions", icon: IconDeviceGamepad2 },
    { label: "Total win", value: formatETB(s.totalWin), href: "/admin/transactions", icon: IconArrowsExchange },
    { label: "GGR (bet − win)", value: formatETB(s.ggr), href: "/admin/transactions", icon: IconChartPie },
    { label: `Provider share (${Math.round(GGR * 100)}%)`, value: formatETB(s.providerShare), href: "/admin/transactions", icon: IconBuildingStore },
    { label: "Your profit", value: formatETB(s.profit), href: "/admin/transactions", icon: IconCash },
    { label: "Providers synced", value: formatNumber(s.providers), href: "/admin/providers", icon: IconBuildingStore },
    { label: "Games synced", value: formatNumber(s.games), href: "/admin/games", icon: IconDeviceGamepad2 },
    { label: "Game sessions", value: formatNumber(s.sessions), href: "/admin/transactions", icon: IconArrowsExchange },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-xl font-bold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Everything at a glance. Provider GGR share is {Math.round(GGR * 100)}%.</p>
        </div>
        <CatalogueSyncButton />
      </div>

      <section className="rounded-3xl border bg-gradient-to-br from-primary/15 via-card to-accent/15 p-5">
        <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase"><IconChartPie className="size-4" /> Profit (after provider share)</p>
        <div className="mt-2 flex flex-wrap items-end gap-x-6 gap-y-2">
          <p className="font-heading text-3xl font-bold">{formatETB(s.profit)}</p>
          <p className="text-sm text-muted-foreground">GGR {formatETB(s.ggr)} · provider share {formatETB(s.providerShare)} ({Math.round(GGR * 100)}%)</p>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">GGR = total bet − total win across all game transactions.</p>
        {s.pendingWithdrawals > 0 && <Badge variant="destructive" className="mt-3"><Link href="/admin/withdrawals">{s.pendingWithdrawals} withdrawal(s) awaiting review</Link></Badge>}
        <div className="mt-4">
          <ProfitChart totalBet={s.totalBet} totalWin={s.totalWin} ggr={s.ggr} providerShare={s.providerShare} profit={s.profit} />
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border bg-card">
        <Table>
          <TableCaption>Platform totals — tap a row to open that section.</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Metric</TableHead>
              <TableHead className="text-right">Value</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => {
              const Icon = r.icon;
              const highlight = r.label.startsWith("Your profit");
              return (
                <TableRow key={r.label} className={highlight ? "bg-primary/5 font-bold" : undefined}>
                  <TableCell>
                    <Link href={r.href} className="flex items-center gap-2 hover:text-primary">
                      <Icon className="size-4 text-muted-foreground" />{r.label}
                    </Link>
                  </TableCell>
                  <TableCell className="text-right font-heading font-bold tabular-nums">{r.value}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </section>
    </div>
  );
}
