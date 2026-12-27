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
 * Game card: cover image, bottom-to-top fade-up gradient layer with the
 * game name in bold and muted small provider/type text beneath it.
 */
export function GameCard({ game, index = 0 }: { game: GameCardData; index?: number }) {
  const { data: session } = useSession();
  const signedIn = !!session?.user;
  const href = `/games/${encodeURIComponent(game.providerCode)}/${encodeURIComponent(game.gameCode || "lobby")}`;

  const inner = (
    <>
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        {game.banner ? (
          <Image src={game.banner} alt={game.name} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-cover transition-transform duration-300 group-hover:scale-105" unoptimized />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/25 via-muted to-accent/30">
            <IconPlayFootball className="size-10 text-muted-foreground" />
          </div>
        )}
        {/* bottom-to-top fade-up layer */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.45, delay: Math.min(index * 0.04, 0.3) }}
          className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/55 to-transparent px-3 pt-10 pb-2.5"
        >
          <p className="truncate text-sm font-bold text-white">{game.name}</p>
          <p className="truncate text-[11px] font-semibold text-white/65">{game.providerName ?? game.providerCode}{game.gameCode ? ` · ${game.gameCode}` : ""}</p>
        </motion.div>
        {!game.isOnline && <Badge variant="destructive" className="absolute top-2 right-2">Maintenance</Badge>}
      </div>
    </>
  );

  const cls = cn("group block overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:shadow-md hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-ring outline-none", !game.isOnline && "pointer-events-none opacity-60");

  if (!signedIn) {
    return (
      <button type="button" onClick={() => openAuthDialog("Sign in with Telegram to play this game.")} className={cn(cls, "w-full text-left")} aria-label={`Play ${game.name}`}>
        {inner}
      </button>
    );
  }
  return <Link href={href} className={cls} aria-label={`Play ${game.name}`}>{inner}</Link>;
}
