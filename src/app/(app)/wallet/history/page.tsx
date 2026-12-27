import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { HistoryList, type HistoryItem } from "@/components/wallet/history-list";
import { getCurrentUser } from "@/lib/session";
import { toNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/?auth=1");

  const [deposits, withdrawals, txns] = await Promise.all([
    prisma.deposit.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 100 }),
    prisma.withdrawal.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 100 }),
    prisma.gameTransaction.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 200 }),
  ]);

  const items: HistoryItem[] = [
    ...deposits.map((d) => ({ id: `d-${d.id}`, kind: "deposit" as const, label: `Deposit · ${d.provider}`, sub: "Telebirr receipt verified", amount: toNumber(d.amount), date: d.createdAt.toISOString() })),
    ...withdrawals.map((w) => ({ id: `w-${w.id}`, kind: "withdrawal" as const, label: `Withdrawal · ${w.payoutMethod}`, sub: `${w.payoutName ?? ""} ${w.payoutAccount}`.trim(), amount: -toNumber(w.amount), status: w.status, date: w.createdAt.toISOString() })),
    ...txns.flatMap((t) => {
      const bet = toNumber(t.betMoney); const win = toNumber(t.winMoney);
      const out: HistoryItem[] = [];
      if (bet > 0) out.push({ id: `b-${t.id}`, kind: "bet", label: `Bet · ${t.providerCode}`, sub: t.gameCode, amount: -bet, date: t.createdAt.toISOString() });
      if (win > 0) out.push({ id: `wn-${t.id}`, kind: "win", label: `Win · ${t.providerCode}`, sub: t.gameCode, amount: win, date: t.createdAt.toISOString() });
      return out;
    }),
  ].sort((a, b) => +new Date(b.date) - +new Date(a.date));

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <div>
        <h1 className="font-heading text-xl font-bold">History</h1>
        <p className="text-sm text-muted-foreground">Filter by deposits, withdrawals, bets and wins. Refresh for the latest.</p>
      </div>
      <HistoryList items={items} />
    </main>
  );
}
