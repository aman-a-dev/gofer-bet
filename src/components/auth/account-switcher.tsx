"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { IconCheck, IconPlus, IconBrandTelegram, IconTrash } from "@tabler/icons-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { authClient } from "@/lib/auth-client";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

export interface StoredAccount {
  id: string;
  name: string;
  username: string | null;
  image: string | null;
}

interface DeviceSession {
  token: string;
  userId: string;
  user?: { id: string; name?: string; image?: string | null };
}

const KEY = "gofer:accounts";
const MAX_ACCOUNTS = 5; // matches multiSession({ maximumSessions: 5 })

function loadAccounts(current: StoredAccount): StoredAccount[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed: StoredAccount[] = raw ? JSON.parse(raw) : [];
    return [current, ...parsed.filter((a) => a.id !== current.id)].slice(0, MAX_ACCOUNTS);
  } catch {
    return [current];
  }
}

function saveAccounts(accounts: StoredAccount[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(accounts.slice(0, MAX_ACCOUNTS)));
  } catch {}
}

/**
 * Account switcher backed by Better Auth's multi-session plugin
 * (https://better-auth.com/docs/plugins/multi-session):
 * every sign-in on this device keeps its own session cookie; switching
 * calls authClient.multiSession.setActive({sessionToken}) — the session
 * changes instantly, NO sign-out and NO Telegram re-authorisation.
 * Only the first sign-in per account goes through Telegram OIDC;
 * authClient.listAccounts() lists the auth methods on the current user.
 */
export function AccountSwitcher({ current }: { current: StoredAccount }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [accounts, setAccounts] = useState<StoredAccount[]>([current]);
  const [deviceSessions, setDeviceSessions] = useState<DeviceSession[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const loaded = loadAccounts(current);
    setAccounts(loaded);
    saveAccounts(loaded);
  }, [current.id, current.name, current.username, current.image]); // eslint-disable-line react-hooks/exhaustive-deps, react-hooks/set-state-in-effect -- syncing localStorage mirror of the server user

  async function refreshDeviceSessions() {
    try {
      const res = await authClient.multiSession.listDeviceSessions();
      if (res?.data) setDeviceSessions(res.data as unknown as DeviceSession[]);
    } catch {
      setDeviceSessions([]);
    }
  }

  // Refresh the device-session list whenever the dialog opens (event-driven fetch).

  /** Switch by activating that account's existing device session — no re-auth. */
  async function switchTo(target: StoredAccount) {
    if (target.id === current.id) return;
    setBusyId(target.id);
    try {
      const sessionForUser = deviceSessions.find((s) => s.userId === target.id || s.user?.id === target.id);
      if (sessionForUser?.token) {
        const res = await authClient.multiSession.setActive({ sessionToken: sessionForUser.token });
        if (res?.error) throw new Error(res.error.message);
        toast.add({ title: `Switched to ${target.username ? `@${target.username}` : target.name}`, type: "success" });
        setOpen(false);
        router.refresh();
        return;
      }
      // No live session for that account on this device (expired/revoked):
      // fall back to a fresh Telegram sign-in for that account only.
      toast.add({
        title: "Session expired",
        description: "Sign in again with Telegram to restore this account.",
      });
      await authClient.signInWithTelegramOIDC({ callbackURL: "/profile" });
    } catch {
      toast.add({ title: "Could not switch account", description: "Please try again.", type: "error" });
    } finally {
      setBusyId(null);
    }
  }

  async function signInAnother() {
    if (accounts.length >= MAX_ACCOUNTS) {
      toast.add({ title: `You can keep up to ${MAX_ACCOUNTS} accounts here`, description: "Remove one before adding another.", type: "error" });
      return;
    }
    // First sign-in for a new account goes through Telegram; afterwards it
    // is kept as a device session and switched to without re-authorising.
    await authClient.signInWithTelegramOIDC({ callbackURL: "/profile" });
  }

  async function remove(target: StoredAccount) {
    if (target.id === current.id) {
      toast.add({ title: "You are signed in as this account", type: "error" });
      return;
    }
    const sessionForUser = deviceSessions.find((s) => s.userId === target.id || s.user?.id === target.id);
    if (sessionForUser?.token) {
      try {
        await authClient.multiSession.revoke({ sessionToken: sessionForUser.token });
      } catch {}
    }
    const next = accounts.filter((a) => a.id !== target.id);
    setAccounts(next);
    saveAccounts(next);
    void refreshDeviceSessions();
    toast.add({ title: "Account removed from this device", type: "success" });
  }

  const initials = current.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase() || "G";
  const hasDeviceSession = (id: string) => deviceSessions.some((s) => s.userId === id || s.user?.id === id);

  return (
    <>
      <button type="button" onClick={() => { setOpen(true); void refreshDeviceSessions(); }} className="flex items-center gap-2 rounded-full border bg-card py-1 pr-3 pl-1 text-xs font-bold transition hover:border-primary/50" aria-label="Switch account">
        <Avatar className="size-6"><AvatarImage src={current.image ?? undefined} alt="" /><AvatarFallback>{initials}</AvatarFallback></Avatar>
        Switch account
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-heading font-bold">Accounts</DialogTitle>
            <DialogDescription>
              Up to {MAX_ACCOUNTS} accounts on this device. Tap an account to switch instantly — no Telegram re-approval needed.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            {accounts.map((a) => (
              <div key={a.id} className={cn("flex items-center gap-3 rounded-xl border p-3", a.id === current.id && "border-primary/60 bg-primary/5")}>
                <Avatar className="size-10"><AvatarImage src={a.image ?? undefined} alt="" /><AvatarFallback>{a.name.slice(0, 2).toUpperCase()}</AvatarFallback></Avatar>
                <div className="min-w-0 flex-1 text-left">
                  <p className="truncate text-sm font-bold">{a.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {a.username ? `@${a.username}` : a.id}
                    {a.id !== current.id ? (hasDeviceSession(a.id) ? " · session saved" : " · needs sign-in") : ""}
                  </p>
                </div>
                {a.id === current.id ? (
                  <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-primary"><IconCheck className="size-4" /> Active</span>
                ) : (
                  <span className="flex shrink-0 items-center gap-1">
                    <Button size="sm" onClick={() => switchTo(a)} disabled={busyId === a.id}>
                      {busyId === a.id ? <Spinner className="mr-1 size-3.5" /> : null}
                      {busyId === a.id ? "Switching…" : "Switch"}
                    </Button>
                    <Button variant="ghost" size="icon-sm" onClick={() => remove(a)} aria-label={`Remove ${a.name}`}>
                      <IconTrash className="size-4" />
                    </Button>
                  </span>
                )}
              </div>
            ))}
            <Button variant="outline" className="w-full" onClick={signInAnother} disabled={accounts.length >= MAX_ACCOUNTS}>
              <IconPlus className="mr-2 size-4" /> <IconBrandTelegram className="mr-1 size-4" /> Add another account
            </Button>
            <p className="text-center text-[11px] text-muted-foreground">Each account keeps its own wallet balance and session on this device.</p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
