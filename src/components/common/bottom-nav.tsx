"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { IconHome, IconUser, IconWallet, IconCash, IconBallFootball } from "@tabler/icons-react";
import { useSession } from "@/lib/auth-client";
import { openAuthDialog } from "@/components/auth/auth-dialog";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/", label: "Home", icon: IconHome, auth: false },
  { href: "/wallet/deposit", label: "Deposit", icon: IconCash, auth: true },
  { href: "/wallet", label: "Wallet", icon: IconWallet, auth: true },
  { href: "/sports", label: "Sports", icon: IconBallFootball, auth: true },
  { href: "/profile", label: "Profile", icon: IconUser, auth: true },
] as const;

/**
 * Floating pill bottom nav: bold filled icons, active item gets an
 * animated primary pill (spring layoutId) + filled icon. Token colours only.
 */
export function BottomNav() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const signedIn = !!session?.user;

  if (pathname?.startsWith("/games/") || pathname?.startsWith("/admin")) return null;

  return (
    <nav aria-label="Main" className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-4">
      <motion.div
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        className="pointer-events-auto mx-auto grid h-16 max-w-lg grid-cols-5 rounded-full border border-primary/20 bg-card/95 px-1.5 shadow-xl shadow-primary/10 backdrop-blur supports-[backdrop-filter]:bg-card/85"
      >
        {ITEMS.map((item) => {
          const active = item.href === "/" ? pathname === "/" : !!pathname?.startsWith(item.href);
          const Icon = item.icon;
          const label = (
            <span className={cn("text-[11px] font-black tracking-wide", active ? "text-primary-foreground" : "text-muted-foreground")}>
              {item.label}
            </span>
          );
          const iconEl = (
            <Icon
              className={cn("size-6 transition-all duration-200", active ? "scale-110 text-primary-foreground" : "text-muted-foreground")}
              strokeWidth={active ? 2.6 : 2.1}
              fill={active ? "currentColor" : "none"}
            />
          );
          const className = "relative flex flex-col items-center justify-center gap-0.5 rounded-full outline-none transition-transform duration-150 focus-visible:ring-2 focus-visible:ring-ring active:scale-90";

          if (item.auth && !signedIn) {
            return (
              <motion.button key={item.href} type="button" whileTap={{ scale: 0.9 }} onClick={() => openAuthDialog(`Sign in with Telegram to open ${item.label}.`)} className={className} aria-label={item.label}>
                {iconEl}
                {label}
              </motion.button>
            );
          }
          return (
            <Link key={item.href} href={item.href} className={className} aria-current={active ? "page" : undefined} aria-label={item.label}>
              {active && (
                <motion.span
                  layoutId="bottom-nav-pill"
                  className="absolute inset-1 rounded-full bg-primary shadow-md shadow-primary/40"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                />
              )}
              <span className="relative flex flex-col items-center justify-center gap-0.5">{iconEl}{label}</span>
            </Link>
          );
        })}
      </motion.div>
    </nav>
  );
}
