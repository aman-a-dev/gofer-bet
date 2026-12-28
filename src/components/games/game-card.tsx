"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { IconPlayFootball } from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { useSession } from "@/lib/auth-client";
import { openAuthDialog } from "@/components/auth/auth-dialog";
import { cn } from "@/lib/utils";

export interface GameCardData {
  id: string;
  providerCode: string;
  providerName?: string | null;
  gameCode: string;
  name: string;
  banner: string | null;
  isOnline: boolean;
}

/**
 * Lobby game card (screenshot style): artwork on top, compact label bar
 * beneath it with a small provider tag and the game name.
 */
export function GameCard({ game, index = 0 }: { game: GameCardData; index?: number }) {
  const { data: session } = useSession();
  const signedIn = !!session?.user;
  const href = `/games/${encodeURIComponent(game.providerCode)}/${encodeURIComponent(game.gameCode || "lobby")}`;

  const inner = (
    <>
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-zinc-900 sm:aspect-[4/3]">
        {game.banner ? (
          <Image src={game.banner} alt={game.name} fill sizes="(max-width: 640px) 25vw, (max-width: 1024px) 20vw, 16vw" className="object-cover transition-transform duration-300 group-hover:scale-105" unoptimized />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-yellow-400/25 via-zinc-900 to-zinc-800">
            <IconPlayFootball className="size-8 text-yellow-400/80" />
          </div>
        )}
        <div className="absolute inset-0 bg-black/0 transition group-hover:bg-black/25" aria-hidden />
        <span className="absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100" aria-hidden>
          <span className="flex size-10 items-center justify-center rounded-full bg-yellow-400 text-black shadow-lg">
            <IconPlayFootball className="size-5" />
          </span>
        </span>
        {!game.isOnline && <Badge variant="destructive" className="absolute top-1.5 right-1.5 text-[10px]">Maintenance</Badge>}
      </div>
      <div className="flex items-center gap-1.5 px-2 py-1.5">
        <span className="shrink-0 rounded bg-yellow-400/15 px-1 py-px text-[9px] font-black tracking-wide text-yellow-500 uppercase">{game.providerCode}</span>
        <p className="min-w-0 flex-1 truncate text-[11px] leading-tight font-bold text-zinc-100 sm:text-xs">{game.name}</p>
      </div>
    </>
  );

  const cls = cn("group block overflow-hidden rounded-xl border border-white/10 bg-backgroundfile:///data/user/0/com.foxdebug.acode/files/public/betting/src/components/games/game-card.tsx shadow-sm transition hover:border-yellow-400/50 hover:shadow-md focus-visible:ring-2 focus-visible:ring-yellow-400 outline-none", !game.isOnline && "pointer-events-none opacity-60");

  const wrapped = (
    <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-20px" }} transition={{ duration: 0.35, delay: Math.min((index % 12) * 0.03, 0.3) }}>
      {inner}
    </motion.div>
  );

  if (!signedIn) {
    return (
      <button type="button" onClick={() => openAuthDialog("Sign in with Telegram to play this game.")} className={cn(cls, "w-full text-left")} aria-label={`Play ${game.name}`}>
        {wrapped}
      </button>
    );
  }
  return <Link href={href} className={cls} aria-label={`Play ${game.name}`}>{wrapped}</Link>;
}
