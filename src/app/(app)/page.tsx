import Link from "next/link";
import { IconCash, IconShieldCheck } from "@tabler/icons-react";
import prisma from "@/lib/prisma";
import { GamesBrowser } from "@/components/games/games-browser";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getCurrentUser } from "@/lib/session";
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
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-yellow-400/20 bg-gradient-to-r from-yellow-400/10 via-zinc-950 to-zinc-950 px-4 py-3.5">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-yellow-400 uppercase"><IconShieldCheck className="size-3.5" /> Telebirr deposits · ETB only</p>
          <h1 className="mt-0.5 truncate font-heading text-lg font-black text-white">
            {user ? `Welcome back, ${user.name.split(" ")[0]}` : "Play mini games. Win in Birr."}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/wallet/deposit" className={buttonVariants({ size: "sm" })}><IconCash className="mr-1 size-4" /> Deposit</Link>
          <a href={SUPPORTLINK} target="_blank" rel="noreferrer" className="text-xs font-bold text-yellow-400 hover:underline">Support</a>
        </div>
      </section>

      <section aria-label="Games">
        <GamesBrowser
          games={miniFirst.map((g) => ({ id: g.id, providerCode: g.provider.code, providerName: g.provider.name, gameCode: g.gameCode, name: g.name, banner: g.banner, isOnline: g.isOnline }))}
          providers={providers.map((p) => ({ code: p.code, name: p.name, type: p.type }))}
        />
      </section>
    </main>
  );
}
