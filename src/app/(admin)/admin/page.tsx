import Link from "next/link";
import { IconUsers, IconCash, IconArrowUpRight, IconDeviceGamepad2, IconBuildingStore, IconArrowsExchange, IconChartPie } from "@tabler/icons-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getAdminStats } from "@/actions/admin";
import { formatETB, formatNumber } from "@/lib/utils";
import { GGR } from "@/lib/constants";
import { CatalogueSyncButton } from "@/components/admin/catalogue-manager";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const s = await getAdminStats();
  const cards = [
    { label: "Users", value: formatNumber(s.users), icon: IconUsers, href: "/admin/users" },
    { label: "Pending withdrawals", value: formatNumber(s.pendingWithdrawals), icon: IconArrowUpRight, href: "/admin/withdrawals" },
    { label: "Total deposits", value: formatETB(s.totalDeposits), icon: IconCash, href: "/admin/deposits" },
    { label: "Paid withdrawals", value: formatETB(s.totalPaidWithdrawals), icon: IconArrowUpRight, href: "/admin/withdrawals" },
    { label: "Total bet", value: formatETB(s.totalBet), icon: IconDeviceGamepad2, href: "/admin/transactions" },
    { label: "Total win", value: formatETB(s.totalWin), icon: IconArrowsExchange, href: "/admin/transactions" },
    { label: "Providers", value: formatNumber(s.providers), icon: IconBuildingStore, href: "/admin/providers" },
    { label: "Games", value: formatNumber(s.games), icon: IconDeviceGamepad2, href: "/admin/games" },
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
      </section>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link key={c.label} href={c.href} className="group">
              <Card className="h-full transition group-hover:border-primary/50">
                <CardContent className="flex flex-col gap-1 p-4">
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase"><Icon className="size-3.5" />{c.label}</span>
                  <span className="truncate font-heading text-lg font-bold">{c.value}</span>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
