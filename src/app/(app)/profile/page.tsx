import Link from "next/link";
import { redirect } from "next/navigation";
import { IconBrandTelegram, IconMail, IconPhone, IconCalendar, IconShieldCheck, IconLogout, IconCash, IconArrowUpRight, IconDeviceGamepad2, IconSettings, IconClock, IconKey } from "@tabler/icons-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { AccountSwitcher } from "@/components/auth/account-switcher";
import { SignOutButton } from "@/components/auth/sign-out-button";
import prisma from "@/lib/prisma";
import { getCurrentUser, getSession } from "@/lib/session";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatETB, formatDateTime, toNumber } from "@/lib/utils";
import { SUPPORTLINK } from "@/lib/constants";

export const dynamic = "force-dynamic";

/** Turn a raw user-agent string into a short readable label. */
function parseUserAgent(ua: string | null | undefined): string {
  if (!ua) return "Unknown device";
  const os = /Android/i.test(ua) ? "Android" : /iPhone|iPad/i.test(ua) ? "iOS" : /Windows/i.test(ua) ? "Windows" : /Macintosh|Mac OS/i.test(ua) ? "macOS" : /Linux/i.test(ua) ? "Linux" : "Unknown OS";
  const browser = /Edg\//i.test(ua) ? "Edge" : /OPR\/|Opera/i.test(ua) ? "Opera" : /Chrome/i.test(ua) ? "Chrome" : /Firefox/i.test(ua) ? "Firefox" : /Safari/i.test(ua) ? "Safari" : "Browser";
  return `${browser} on ${os}`;
}

function relativeDays(from: Date, to: Date): string {
  const ms = to.getTime() - from.getTime();
  const days = Math.floor(ms / 86400000);
  if (days <= 0) return "today";
  if (days === 1) return "tomorrow";
  if (days < 30) return `in ${days} days`;
  return `in ${Math.floor(days / 30)} month(s)`;
}

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/?auth=1");

  // Session data comes straight from the database Session model
  // (prisma/schema.prisma `model Session`) — all device sessions for
  // this user, newest first. The multi-session account switcher
  // activates one of these tokens without re-authorising.
  const currentSession = await getSession().catch(() => null);
  const currentToken = currentSession?.session?.token ?? null;
  const [depCount, wdCount, txnAgg, dbSessions] = await Promise.all([
    prisma.deposit.count({ where: { userId: user.id } }),
    prisma.withdrawal.count({ where: { userId: user.id } }),
    prisma.gameTransaction.aggregate({ where: { userId: user.id }, _sum: { betMoney: true, winMoney: true } }),
    prisma.session.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 10 }),
  ]);
  const nowMs = new Date().getTime();

  const initials = user.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase() || "G";
  const totalBet = toNumber(txnAgg._sum.betMoney);
  const totalWin = toNumber(txnAgg._sum.winMoney);

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-5">
      <section className="flex items-center gap-4 rounded-3xl border bg-card p-5">
        <Avatar className="size-20 shrink-0 sm:size-24">
          <AvatarImage src={user.image ?? undefined} alt={user.name} />
          <AvatarFallback className="text-2xl font-bold">{initials}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-xl font-bold tracking-tight">{user.name}</h1>
            {user.role === "ADMIN" && <Badge><IconShieldCheck className="size-3" /> Admin</Badge>}
            {user.banned && <Badge variant="destructive">Suspended</Badge>}
          </div>
          <p className="truncate text-sm text-muted-foreground">{user.telegramUsername ? `@${user.telegramUsername}` : "Telegram user"}</p>
          <p className="mt-1 font-heading text-lg font-bold text-primary">{formatETB(toNumber(user.balance))}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <AccountSwitcher current={{ id: user.id, name: user.name, username: user.telegramUsername, image: user.image }} />
            {(user.role ?? "USER").toUpperCase() === "ADMIN" && (
              <Link href="/admin" className={buttonVariants({ size: "sm" })}>
                <IconSettings className="mr-1.5 size-4" /> Admin panel
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-3 gap-3 text-center">
        <div className="rounded-2xl border bg-card p-3"><p className="font-heading text-lg font-bold">{depCount}</p><p className="text-[11px] font-semibold text-muted-foreground">DEPOSITS</p></div>
        <div className="rounded-2xl border bg-card p-3"><p className="font-heading text-lg font-bold">{wdCount}</p><p className="text-[11px] font-semibold text-muted-foreground">WITHDRAWALS</p></div>
        <div className="rounded-2xl border bg-card p-3"><p className="font-heading text-lg font-bold">{formatETB(totalWin - totalBet, { decimals: 0 })}</p><p className="text-[11px] font-semibold text-muted-foreground">GAME NET</p></div>
      </section>

      <section className="rounded-2xl border bg-card p-4">
        <h2 className="mb-3 font-heading text-sm font-bold">Personal data</h2>
        <dl className="flex flex-col gap-3 text-sm">
          <Row icon={<IconBrandTelegram className="size-4" />} label="Telegram" value={user.telegramUsername ? `@${user.telegramUsername}` : "—"} />
          <Row icon={<IconMail className="size-4" />} label="Email" value={user.email} />
          <Row icon={<IconPhone className="size-4" />} label="Phone" value={user.telegramPhoneNumber ?? "Not shared"} />
          <Row icon={<IconCalendar className="size-4" />} label="Member since" value={formatDateTime(user.createdAt)} />
          <Row icon={<IconDeviceGamepad2 className="size-4" />} label="Total wagered" value={`${formatETB(totalBet)} · won ${formatETB(totalWin)}`} />
          <Row icon={<IconKey className="size-4" />} label="HZURA player" value={user.hzuraPlayerId ? `${user.hzuraPlayerId} (${user.hzuraCurrency ?? "ETB"})` : "Created on first game"} />
        </dl>
        <Separator className="my-4" />
        <h2 className="mb-1 font-heading text-sm font-bold">Sessions</h2>
        <p className="mb-3 text-xs text-muted-foreground">
          All signed-in sessions for this account from the database, newest first. The row marked{" "}
          <strong className="text-foreground">Active</strong> is this browser right now.
        </p>
        {dbSessions.length === 0 ? (
          <p className="text-sm text-muted-foreground">No session rows recorded yet — you are signed in on this device.</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableCaption className="text-left">Showing {dbSessions.length} session{dbSessions.length === 1 ? "" : "s"} for this account.</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Device</TableHead>
                  <TableHead>IP address</TableHead>
                  <TableHead>Signed in</TableHead>
                  <TableHead>Expires</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dbSessions.map((s) => {
                  const isActive = !!currentToken && s.token === currentToken;
                  const expired = s.expiresAt.getTime() <= nowMs;
                  return (
                    <TableRow key={s.id} className={isActive ? "bg-primary/5 font-semibold" : undefined}>
                      <TableCell className="whitespace-nowrap">{parseUserAgent(s.userAgent)}</TableCell>
                      <TableCell className="whitespace-nowrap">{s.ipAddress ?? "Not recorded"}</TableCell>
                      <TableCell className="whitespace-nowrap">{formatDateTime(s.createdAt)}</TableCell>
                      <TableCell className="whitespace-nowrap">
                        {formatDateTime(s.expiresAt)}
                        <span className="block text-[11px] text-muted-foreground">({relativeDays(s.createdAt, s.expiresAt)})</span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {isActive ? (
                          <Badge className="font-black uppercase"><IconClock className="mr-1 size-3" /> Active</Badge>
                        ) : expired ? (
                          <Badge variant="outline" className="font-black uppercase">Expired</Badge>
                        ) : (
                          <Badge variant="secondary" className="font-black uppercase">Inactive</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
        <p className="mt-3 text-xs text-muted-foreground">
          {dbSessions.length} session{dbSessions.length === 1 ? "" : "s"} on record · User ID{" "}
          <span className="font-mono break-all">{user.id}</span>
          {dbSessions.length > 1 && " — switch accounts above without signing in again."}
        </p>
      </section>

      {user.banned && (
        <div className="rounded-2xl border border-destructive/40 bg-destructive/5 p-4 text-sm">
          <strong>This account is suspended.</strong> {user.banReason ?? "Contact support to appeal."}
        </div>
      )}

      <div className="grid gap-2 sm:grid-cols-3">
        <Link href="/wallet/deposit" className={buttonVariants({ variant: "outline" })}><IconCash className="mr-2 size-4" /> Deposit</Link>
        <Link href="/wallet/withdraw" className={buttonVariants({ variant: "outline" })}><IconArrowUpRight className="mr-2 size-4" /> Withdraw</Link>
        <a href={SUPPORTLINK} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "outline" })}>Support</a>
      </div>

      <SignOutButton />
      <p className="flex items-center justify-center gap-1 text-center text-[11px] text-muted-foreground"><IconLogout className="size-3" /> Play responsibly. Gambling is for adults 18+.</p>
    </main>
  );
}

function Row({ icon, label, value }: { icon?: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      {icon && <span className="mt-0.5 text-muted-foreground">{icon}</span>}
      <dt className="w-36 shrink-0 text-muted-foreground">{label}</dt>
      <dd className="min-w-0 flex-1 font-medium break-all">{value}</dd>
    </div>
  );
}
