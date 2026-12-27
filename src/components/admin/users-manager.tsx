"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IconSearch, IconRefresh, IconCash, IconArrowUpRight, IconDeviceGamepad2, IconArrowsExchange, IconBan, IconShield, IconUser } from "@tabler/icons-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { listUsers, getUserDetail, setUserBan, adjustBalance, setUserRole } from "@/actions/admin";
import { toast } from "@/components/ui/toast";
import { formatETB, formatDateTime } from "@/lib/utils";
import type { SerializedUser } from "@/lib/session";

type Row = Awaited<ReturnType<typeof listUsers>>[number];
type Detail = Awaited<ReturnType<typeof getUserDetail>>;

function initials(name: string) { return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase(); }

export function UsersManager({ initial }: { initial: Row[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initial);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Row | null>(null);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [adjust, setAdjust] = useState("");
  const [banReason, setBanReason] = useState("");

  async function search() {
    setLoading(true);
    setRows(await listUsers(query));
    setLoading(false);
  }

  async function openDetail(row: Row) {
    setSelected(row);
    setDetail(null);
    setDetailLoading(true);
    try { setDetail(await getUserDetail(row.user.id)); }
    catch { toast.add({ title: "Could not load user", type: "error" }); }
    setDetailLoading(false);
  }

  async function refreshDetail() {
    if (!selected) return;
    setDetail(await getUserDetail(selected.user.id));
    setRows(await listUsers(query));
    router.refresh();
  }

  async function doBan(banned: boolean) {
    if (!selected) return;
    setBusy(true);
    const res = await setUserBan({ userId: selected.user.id, banned, reason: banReason || undefined });
    setBusy(false);
    if (res.ok) { toast.add({ title: banned ? "User banned" : "User unbanned", type: "success" }); await refreshDetail(); }
    else toast.add({ title: res.error, type: "error" });
  }

  async function doAdjust() {
    if (!selected) return;
    const amount = Number(adjust);
    if (!Number.isFinite(amount) || amount === 0) { toast.add({ title: "Enter a non-zero amount (+ credit, − debit)", type: "error" }); return; }
    setBusy(true);
    const res = await adjustBalance({ userId: selected.user.id, amount });
    setBusy(false);
    if (res.ok) { toast.add({ title: "Balance updated", description: `New balance ${formatETB(res.data.balance)}`, type: "success" }); setAdjust(""); await refreshDetail(); }
    else toast.add({ title: res.error, type: "error" });
  }

  async function doRole(role: "ADMIN" | "USER") {
    if (!selected) return;
    setBusy(true);
    const res = await setUserRole({ userId: selected.user.id, role });
    setBusy(false);
    if (res.ok) { toast.add({ title: `Role set to ${role}`, type: "success" }); await refreshDetail(); }
    else toast.add({ title: res.error, type: "error" });
  }

  const u: SerializedUser | null = detail?.user ?? selected?.user ?? null;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <IconSearch className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === "Enter" && search()} placeholder="Search name, @username, email, Telegram ID…" className="pl-9" aria-label="Search users" />
        </div>
        <Button onClick={search} disabled={loading}>{loading ? <Spinner className="size-4" /> : "Search"}</Button>
        <Button variant="outline" size="icon" onClick={() => { setQuery(""); listUsers("").then(setRows); }} aria-label="Refresh users"><IconRefresh className="size-4" /></Button>
      </div>

      {rows.length === 0 ? (
        <Empty className="border"><EmptyHeader><EmptyTitle>No users found</EmptyTitle><EmptyDescription>Users appear here after their first Telegram sign-in.</EmptyDescription></EmptyHeader></Empty>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {rows.map((row) => (
            <div key={row.user.id} className="rounded-2xl border bg-card p-4">
              <button type="button" onClick={() => openDetail(row)} className="flex w-full items-center gap-3 text-left">
                <Avatar className="size-11"><AvatarImage src={row.user.image ?? undefined} alt="" /><AvatarFallback>{initials(row.user.name)}</AvatarFallback></Avatar>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-heading text-sm font-bold">{row.user.name}</span>
                    {row.user.role === "ADMIN" && <Badge><IconShield className="size-3" /> Admin</Badge>}
                    {row.user.banned && <Badge variant="destructive"><IconBan className="size-3" /> Banned</Badge>}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">{row.user.telegramUsername ? `@${row.user.telegramUsername} · ` : ""}{row.user.email}</span>
                </span>
                <span className="text-right">
                  <span className="block font-heading text-sm font-bold">{formatETB(row.user.balance)}</span>
                  <span className="block text-[11px] text-muted-foreground">Balance</span>
                </span>
              </button>
              <div className="mt-3 flex flex-wrap gap-2 border-t pt-3 text-xs">
                <RelationChip icon={<IconCash className="size-3.5" />} label="Deposits" count={row.counts.deposits} onClick={() => openDetail(row)} />
                <RelationChip icon={<IconArrowUpRight className="size-3.5" />} label="Withdrawals" count={row.counts.withdrawals} onClick={() => openDetail(row)} />
                <RelationChip icon={<IconDeviceGamepad2 className="size-3.5" />} label="Game sessions" count={row.counts.gameSessions} onClick={() => openDetail(row)} />
                <RelationChip icon={<IconArrowsExchange className="size-3.5" />} label="Transactions" count={row.counts.gameTransactions} onClick={() => openDetail(row)} />
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading font-bold">{u ? u.name : "User"}</DialogTitle>
            <DialogDescription>{u ? `${u.telegramUsername ? `@${u.telegramUsername} · ` : ""}${u.email}` : "Loading…"}</DialogDescription>
          </DialogHeader>

          {detailLoading || !detail || !u ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground"><Spinner className="size-4" /> Loading user…</div>
          ) : (
            <div className="flex flex-col gap-4">
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-xl border bg-muted/40 p-3 text-sm sm:grid-cols-3">
                <Field label="ID" value={u.id} />
                <Field label="Name" value={u.name} />
                <Field label="Email" value={u.email} />
                <Field label="Email verified" value={u.emailVerified ? "Yes" : "No"} />
                <Field label="Telegram ID" value={u.telegramId ?? "—"} />
                <Field label="Telegram username" value={u.telegramUsername ? `@${u.telegramUsername}` : "—"} />
                <Field label="Phone" value={u.telegramPhoneNumber ?? "—"} />
                <Field label="Role" value={u.role ?? "USER"} />
                <Field label="Balance" value={formatETB(u.balance)} />
                <Field label="Banned" value={u.banned ? `Yes${u.banReason ? ` (${u.banReason})` : ""}` : "No"} />
                <Field label="Joined" value={formatDateTime(u.createdAt)} />
                <Field label="Updated" value={formatDateTime(u.updatedAt)} />
              </dl>

              <Tabs defaultValue="deposits">
                <TabsList className="max-w-full overflow-x-auto">
                  <TabsTrigger value="deposits">Deposits ({detail.deposits.length})</TabsTrigger>
                  <TabsTrigger value="withdrawals">Withdrawals ({detail.withdrawals.length})</TabsTrigger>
                  <TabsTrigger value="games">Games ({detail.gameTransactions.length})</TabsTrigger>
                  <TabsTrigger value="sessions">Sessions ({detail.sessions.length})</TabsTrigger>
                </TabsList>
                <TabsContent value="deposits">
                  {detail.deposits.length === 0 ? <Empty><EmptyHeader><EmptyTitle>No deposits</EmptyTitle></EmptyHeader></Empty> : (
                    <ul className="divide-y rounded-xl border">
                      {detail.deposits.map((d) => <li key={d.id} className="flex justify-between gap-2 p-3 text-sm"><span>{d.provider}<span className="block text-xs text-muted-foreground">{formatDateTime(d.createdAt)}</span></span><strong>{formatETB(d.amount)}</strong></li>)}
                    </ul>)}
                </TabsContent>
                <TabsContent value="withdrawals">
                  {detail.withdrawals.length === 0 ? <Empty><EmptyHeader><EmptyTitle>No withdrawals</EmptyTitle></EmptyHeader></Empty> : (
                    <ul className="divide-y rounded-xl border">
                      {detail.withdrawals.map((w) => <li key={w.id} className="flex justify-between gap-2 p-3 text-sm"><span>{w.payoutMethod} → {w.payoutAccount}<span className="block text-xs text-muted-foreground">{w.status} · {formatDateTime(w.createdAt)}</span></span><strong>{formatETB(w.amount)}</strong></li>)}
                    </ul>)}
                </TabsContent>
                <TabsContent value="games">
                  {detail.gameTransactions.length === 0 ? <Empty><EmptyHeader><EmptyTitle>No game transactions</EmptyTitle></EmptyHeader></Empty> : (
                    <ul className="divide-y rounded-xl border">
                      {detail.gameTransactions.map((g) => <li key={g.id} className="flex justify-between gap-2 p-3 text-sm"><span>{g.providerCode} · {g.gameCode}<span className="block text-xs text-muted-foreground">{g.txnType} · bet {formatETB(g.betMoney)} · win {formatETB(g.winMoney)}</span></span><span className="text-xs text-muted-foreground">{formatDateTime(g.createdAt)}</span></li>)}
                    </ul>)}
                </TabsContent>
                <TabsContent value="sessions">
                  {detail.sessions.length === 0 ? <Empty><EmptyHeader><EmptyTitle>No sessions</EmptyTitle></EmptyHeader></Empty> : (
                    <ul className="divide-y rounded-xl border">
                      {detail.sessions.map((s) => <li key={s.id} className="p-3 text-sm">{s.ipAddress ?? "—"}<span className="block truncate text-xs text-muted-foreground">{s.userAgent ?? ""} · expires {formatDateTime(s.expiresAt)}</span></li>)}
                    </ul>)}
                </TabsContent>
              </Tabs>

              <div className="grid gap-4 rounded-xl border p-3 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="adjust">Adjust balance (Br)</Label>
                  <div className="flex gap-2">
                    <Input id="adjust" type="number" step="0.01" value={adjust} onChange={(e) => setAdjust(e.target.value)} placeholder="+100 or −50" disabled={busy} />
                    <Button onClick={doAdjust} disabled={busy}>{busy && <Spinner className="mr-1 size-4" />}Apply</Button>
                  </div>
                  <p className="text-xs text-muted-foreground">Credit with a positive amount, debit with a negative one.</p>
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="ban-reason">Ban reason (optional)</Label>
                  <Input id="ban-reason" value={banReason} onChange={(e) => setBanReason(e.target.value)} placeholder="Reason shown to the user" disabled={busy} />
                  <div className="flex flex-wrap gap-2">
                    {u.banned
                      ? <Button variant="outline" size="sm" onClick={() => doBan(false)} disabled={busy}><IconUser className="mr-1 size-4" />Unban</Button>
                      : <Button variant="destructive" size="sm" onClick={() => doBan(true)} disabled={busy}><IconBan className="mr-1 size-4" />Ban user</Button>}
                    {u.role === "ADMIN"
                      ? <Button variant="outline" size="sm" onClick={() => doRole("USER")} disabled={busy}>Demote to user</Button>
                      : <Button variant="outline" size="sm" onClick={() => doRole("ADMIN")} disabled={busy}><IconShield className="mr-1 size-4" />Make admin</Button>}
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function RelationChip({ icon, label, count, onClick }: { icon: React.ReactNode; label: string; count: number; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex items-center gap-1.5 rounded-full border bg-muted/50 px-2.5 py-1 font-semibold hover:border-primary/50 hover:text-primary">
      {icon} {count} {label}
    </button>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return <div className="min-w-0"><dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">{label}</dt><dd className="truncate font-medium" title={value}>{value}</dd></div>;
}
