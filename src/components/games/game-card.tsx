"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { IconPlayFootball, IconSparkles } from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { useSession } from "@/lib/auth-client";
import { openAuthDialog } from "@/components/auth/auth-dialog";
import { cn } from "@/lib/utils";

export interface GameCardData {
  id: string;
  providerCode: string;
  providerName?: string | null;
  hzuraGameId: string;
  name: string;
  banner: string | null;
  category?: string | null;
  isNew?: boolean;
  featured?: boolean;
  demo?: boolean;
  isOnline: boolean;
}

/**
 * Lobby game card: artwork fills the card, name + studio fade in from a
 * bottom-to-top gradient overlay. Hover lifts + zooms art + play button.
 * Grid: 3 columns on mobile, growing with the screen (GamesBrowser).
 */
export function GameCard({ game, index = 0 }: { game: GameCardData; index?: number }) {
  const { data: session } = useSession();
  const signedIn = !!session?.user;
  const href = `/games/${encodeURIComponent(game.hzuraGameId)}`;

  const inner = (
    <div className="relative aspect-[3/4] w-full overflow-hidden bg-muted sm:aspect-[4/5]">
      {game.banner ? (
        <Image
          src={game.banner}
          alt={game.name}
          fill
          sizes="(max-width: 640px) 33vw, (max-width: 768px) 25vw, (max-width: 1024px) 20vw, (max-width: 1280px) 16vw, 12vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-110 group-active:scale-105"
          unoptimized
        />
      ) : (
        <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/30 via-muted to-card">
          <IconPlayFootball className="size-8 text-primary" />
        </div>
      )}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-background via-background/70 to-transparent" />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-primary/0 transition-colors duration-300 group-hover:bg-primary/10" />
      <span aria-hidden className="absolute inset-0 flex scale-75 items-center justify-center opacity-0 transition-all duration-300 group-hover:scale-100 group-hover:opacity-100">
        <span className="flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/40">
          <IconPlayFootball className="size-5" />
        </span>
      </span>
      <div className="absolute top-1.5 left-1.5 flex flex-col items-start gap-1">
        {game.isNew && (
          <Badge className="bg-accent text-[9px] font-black tracking-wide text-accent-foreground uppercase shadow-sm">
            <IconSparkles className="size-3" /> New
          </Badge>
        )}
        {game.demo && <Badge variant="secondary" className="text-[9px] font-black tracking-wide uppercase">Demo</Badge>}
      </div>
      {!game.isOnline && <Badge variant="destructive" className="absolute top-1.5 right-1.5 text-[10px]">Maintenance</Badge>}
      <div className="absolute inset-x-0 bottom-0 p-2">
        <p className="truncate text-[11px] leading-tight font-black text-foreground sm:text-xs">{game.name}</p>
        <p className="mt-0.5 truncate text-[9px] font-bold tracking-wide text-muted-foreground uppercase">
          {game.providerName ?? game.providerCode}{game.category ? ` · ${game.category}` : ""}
        </p>
      </div>
    </div>
  );

  const cls = cn(
    "group block w-full overflow-hidden rounded-2xl border bg-card shadow-sm outline-none transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-lg hover:shadow-primary/15 focus-visible:ring-2 focus-visible:ring-ring active:translate-y-0",
    !game.isOnline && "pointer-events-none opacity-60",
  );

  const wrapped = (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-20px" }}
      transition={{ duration: 0.35, delay: Math.min((index % 12) * 0.04, 0.35), ease: "easeOut" }}
      whileTap={{ scale: 0.97 }}
    >
      {inner}
    </motion.div>
  );

  if (!signedIn) {
    return (
      <button type="button" onClick={() => openAuthDialog("Sign in with Telegram to play this game.")} className={cn(cls, "text-left")} aria-label={`Play ${game.name}`}>
        {wrapped}
      </button>
    );
  }
  return <Link href={href} className={cls} aria-label={`Play ${game.name}`}>{wrapped}</Link>;
}
