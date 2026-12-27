import Link from "next/link";
import { IconCash, IconArrowUpRight, IconShieldCheck } from "@tabler/icons-react";
import prisma from "@/lib/prisma";
import { GamesBrowser } from "@/components/games/games-browser";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getCurrentUser } from "@/lib/session";
import { toNumber, formatETB } from "@/lib/utils";
import { SUPPORTLINK } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();
  // First-load safety: if DATABASE_URL is unset/unmigrated the DB is
  // unreachable — render the shell with an empty catalogue instead of
  // throwing in the Server Component (React error #441 in production).
  let providers: Awaited<ReturnType<typeof prisma.provider.findMany>> = [];
  let games: Awaited<ReturnType<typeof prisma.game.findMany<{ include: { provider: { select: { code: true; name: true; type: true } } } }>>> = [];
  try {
    [providers, games] = await Promise.all([
      prisma.provider.findMany({ where: { isOnline: true }, orderBy: { name: "asc" } }),
      prisma.game.findMany({
        where: { isOnline: true, provider: { isOnline: true } },
        orderBy: [{ provider: { name: "asc" } }, { name: "asc" }],
        take: 500,
        include: { provider: { select: { code: true, name: true, type: true } } },
      }),
    ]);
  } catch (err) {
    console.error("[home] catalogue query failed (is DATABASE_URL set and migrated?):", err);
  }

  const miniFirst = [...games].sort((a, b) => {
    const am = a.provider.type === "MINI" ? 0 : 1;
    const bm = b.provider.type === "MINI" ? 0 : 1;
    return am - bm;
  });

  return (
    <main className="flex flex-col gap-6">
      <section className="overflow-hidden rounded-3xl border bg-gradient-to-br from-primary/15 via-card to-accent/20 p-5 sm:p-7">
        <Badge variant="secondary" className="mb-3"><IconShieldCheck className="size-3" /> Telebirr deposits · ETB only</Badge>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-balance sm:text-3xl">
          {user ? `Welcome back, ${user.name.split(" ")[0]}` : "Play mini games. Win in Birr."}
        </h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">
          Deposit from 50 Br, play instantly, and withdraw winnings from 500 Br. Your wallet balance updates in real time.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {user ? (
            <>
              <span className="rounded-full border bg-background px-3 py-1.5 text-sm font-bold">Balance {formatETB(toNumber(user.balance))}</span>
              <Link href="/wallet/deposit" className={buttonVariants({ size: "sm" })}><IconCash className="mr-1 size-4" /> Deposit</Link>
              <Link href="/wallet/withdraw" className={buttonVariants({ size: "sm", variant: "outline" })}><IconArrowUpRight className="mr-1 size-4" /> Withdraw</Link>
            </>
          ) : (
            <Link href="/wallet/deposit" className={buttonVariants({ size: "sm" })}>Deposit &amp; play</Link>
          )}
          <a href={SUPPORTLINK} target="_blank" rel="noreferrer" className="text-sm font-semibold text-primary hover:underline">Support on Telegram</a>
        </div>
      </section>

      <section aria-label="Games">
        <div className="mb-3 flex items-end justify-between gap-3">
          <h2 className="font-heading text-lg font-bold">Games</h2>
          <p className="text-xs text-muted-foreground">Mini games first · tap a game to launch</p>
        </div>
        <GamesBrowser
          games={miniFirst.map((g) => ({ id: g.id, providerCode: g.provider.code, providerName: g.provider.name, gameCode: g.gameCode, name: g.name, banner: g.banner, isOnline: g.isOnline }))}
          providers={providers.map((p) => ({ code: p.code, name: p.name, type: p.type }))}
        />
      </section>
    </main>
  );
}
