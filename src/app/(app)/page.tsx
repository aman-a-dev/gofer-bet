import Link from "next/link";
import { IconCash, IconShieldCheck, IconDeviceGamepad2, IconTrophy, IconBallFootball } from "@tabler/icons-react";
import prisma from "@/lib/prisma";
import { GamesBrowser } from "@/components/games/games-browser";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getCurrentUser } from "@/lib/session";
import { SUPPORTLINK } from "@/lib/constants";
import { formatETB, toNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();
  let providers: Awaited<ReturnType<typeof prisma.provider.findMany>> = [];
  let games: Awaited<ReturnType<typeof prisma.game.findMany<{ include: { provider: { select: { code: true; name: true } } } }>>> = [];
  try {
    [providers, games] = await Promise.all([
      prisma.provider.findMany({ where: { isOnline: true }, orderBy: { name: "asc" } }),
      prisma.game.findMany({
        where: { isOnline: true, provider: { isOnline: true } },
        orderBy: [{ featured: "desc" }, { isNew: "desc" }, { name: "asc" }],
        take: 500,
        include: { provider: { select: { code: true, name: true } } },
      }),
    ]);
  } catch (err) {
    console.error("[home] catalogue query failed (is DATABASE_URL set and migrated?):", err);
  }

  const featuredCount = games.filter((g) => g.featured).length;

  return (
    <main className="flex flex-col gap-6">
      {/* Hero / welcome strip — globals.css token colours only */}
      <section className="relative overflow-hidden rounded-3xl border border-primary/25 bg-gradient-to-br from-primary/15 via-card to-accent/15 px-5 py-5 shadow-sm">
        <div aria-hidden className="pointer-events-none absolute -top-10 -right-10 size-40 rounded-full bg-primary/15 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-12 left-1/3 size-36 rounded-full bg-accent/20 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-[11px] font-black tracking-wide text-primary uppercase">
              <IconShieldCheck className="size-3.5" /> Telebirr deposits · ETB only
            </p>
            <h1 className="mt-1 truncate font-heading text-2xl font-black tracking-tight sm:text-3xl">
              {user ? `Welcome back, ${user.name.split(" ")[0]}` : "Play. Win. Cash out in Birr."}
            </h1>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              {user
                ? `Your balance is ${formatETB(toNumber(user.balance))}. Pick a game below and start playing.`
                : "Slots, live casino, crash and a live sportsbook feed — deposit with Telebirr in seconds."}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="font-bold">
                <IconDeviceGamepad2 className="size-3.5" /> {games.length}+ games
              </Badge>
              {featuredCount > 0 && (
                <Badge className="bg-accent font-bold text-accent-foreground">
                  <IconTrophy className="size-3.5" /> {featuredCount} featured
                </Badge>
              )}
              <Badge variant="outline" className="font-bold">{providers.length} studios</Badge>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/wallet/deposit" className={buttonVariants({ size: "lg" })}>
              <IconCash className="mr-1.5 size-4" /> Deposit
            </Link>
            <Link href="/sports" className={buttonVariants({ size: "lg", variant: "outline" })}>
              <IconBallFootball className="mr-1.5 size-4" /> Sportsbook
            </Link>
            <a href={SUPPORTLINK} target="_blank" rel="noreferrer" className="text-sm font-bold text-primary hover:underline">
              Support
            </a>
          </div>
        </div>
      </section>

      <section aria-label="Games">
        <GamesBrowser
          games={games.map((g) => ({
            id: g.id,
            providerCode: g.provider.code,
            providerName: g.provider.name,
            hzuraGameId: g.hzuraGameId,
            name: g.name,
            banner: g.banner,
            category: g.category,
            isNew: g.isNew,
            featured: g.featured,
            demo: g.demo,
            isOnline: g.isOnline,
          }))}
          providers={providers.map((p) => ({ code: p.code, name: p.name, category: "" }))}
        />
      </section>
    </main>
  );
}
