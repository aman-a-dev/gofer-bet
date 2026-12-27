"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconWallet, IconBrandTelegram } from "@tabler/icons-react";
import { AnimatedThemeToggler } from "@/components/common/animated-theme-toggler";
import { openAuthDialog } from "@/components/auth/auth-dialog";
import { useSession } from "@/lib/auth-client";
import { formatETBCompact } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function TopNav({ balance = 0 }: { balance?: number }) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const user = session?.user;
  const isGamePage = pathname?.startsWith("/games/");

  if (isGamePage) return null; // game page renders its own fixed bar

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4">
        <Link href="/" className="flex items-center gap-2" aria-label="Gofer Bet home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="Gofer Bet" className="h-9 w-9 rounded-xl object-contain" />
          <span className="font-heading text-base font-bold tracking-tight">Gofer<span className="text-primary">Bet</span></span>
        </Link>

        <div className="flex items-center gap-2">
          {user ? (
            <Link href="/wallet" className={cn("flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5 text-sm font-bold hover:border-primary/50")}>
              <IconWallet className="size-4 text-primary" />
              <span>{formatETBCompact(balance)}</span>
            </Link>
          ) : (
            <button type="button" onClick={() => openAuthDialog("Sign in with Telegram to see your balance and play.")} className="flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
              <IconBrandTelegram className="size-4" /> Sign in
            </button>
          )}
          <AnimatedThemeToggler className="rounded-full border bg-card p-2 hover:bg-accent" />
        </div>
      </div>
    </header>
  );
}
