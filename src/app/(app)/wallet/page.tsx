import Link from "next/link";
import { redirect } from "next/navigation";
import { IconCash, IconArrowUpRight, IconHistory, IconWallet } from "@tabler/icons-react";
import { Card, CardContent } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/session";
import { formatETB, toNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

const LINKS = [
  { href: "/wallet/deposit", title: "Deposit", desc: "Verify a Telebirr SMS and credit instantly", icon: IconCash },
  { href: "/wallet/withdraw", title: "Withdraw", desc: "Cash out from 500 Br to your account", icon: IconArrowUpRight },
  { href: "/wallet/history", title: "History", desc: "Deposits, withdrawals and game activity", icon: IconHistory },
];

export default async function WalletPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/?auth=1");

  return (
    <main className="flex flex-col gap-5">
      <div>
        <h1 className="font-heading text-xl font-bold">Wallet</h1>
        <p className="text-sm text-muted-foreground">Your ETB balance and money actions.</p>
      </div>

      <section className="rounded-3xl border bg-gradient-to-br from-primary/15 via-card to-accent/15 p-5">
        <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase"><IconWallet className="size-4" /> Balance</p>
        <p className="mt-1 font-heading text-3xl font-bold">{formatETB(toNumber(user.balance))}</p>
        <p className="mt-1 text-xs text-muted-foreground">Updated instantly when you deposit, bet or win.</p>
      </section>

      <div className="grid gap-3 sm:grid-cols-3">
        {LINKS.map((l) => {
          const Icon = l.icon;
          return (
            <Link key={l.href} href={l.href} className="group">
              <Card className="h-full transition group-hover:border-primary/50 group-hover:shadow-sm">
                <CardContent className="flex flex-col gap-2 p-4">
                  <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary"><Icon className="size-5" /></span>
                  <span className="font-heading text-sm font-bold">{l.title}</span>
                  <span className="text-xs text-muted-foreground">{l.desc}</span>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
