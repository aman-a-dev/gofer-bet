"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconHome, IconUser, IconWallet, IconCash } from "@tabler/icons-react";
import { useSession } from "@/lib/auth-client";
import { openAuthDialog } from "@/components/auth/auth-dialog";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/", label: "Home", icon: IconHome, auth: false },
  { href: "/wallet/deposit", label: "Deposit", icon: IconCash, auth: true },
  { href: "/wallet", label: "Wallet", icon: IconWallet, auth: true },
  { href: "/profile", label: "Profile", icon: IconUser, auth: true },
] as const;

/** Floating pill bottom nav: inset from the screen edges (not edge-to-edge),
 *  bold labels, active item highlighted. */
export function BottomNav() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const signedIn = !!session?.user;

  if (pathname?.startsWith("/games/") || pathname?.startsWith("/admin")) return null;

  return (
    <nav aria-label="Main" className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-4">
      <div className="pointer-events-auto mx-auto grid h-16 max-w-md grid-cols-4 rounded-full border bg-card/95 px-2 shadow-lg shadow-black/10 backdrop-blur supports-[backdrop-filter]:bg-card/85">
        {ITEMS.map((item) => {
          const active = item.href === "/" ? pathname === "/" : !!pathname?.startsWith(item.href);
          const Icon = item.icon;
          const className = cn(
            "flex flex-col items-center justify-center gap-1 rounded-full text-xs font-bold transition-colors",
            active ? "text-primary" : "text-muted-foreground hover:text-foreground",
          );
          if (item.auth && !signedIn) {
            return (
              <button key={item.href} type="button" onClick={() => openAuthDialog(`Sign in with Telegram to open ${item.label}.`)} className={className}>
                <Icon className={cn("size-5", active && "stroke-[2.5]")} />{item.label}
              </button>
            );
          }
          return (
            <Link key={item.href} href={item.href} className={className} aria-current={active ? "page" : undefined}>
              <Icon className={cn("size-5", active && "stroke-[2.5]")} />{item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
