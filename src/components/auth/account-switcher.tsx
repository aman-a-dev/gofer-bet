"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { IconCheck, IconPlus, IconBrandTelegram, IconLogout } from "@tabler/icons-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { authClient } from "@/lib/auth-client";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

export interface StoredAccount {
  id: string;
  name: string;
  username: string | null;
  image: string | null;
}

const KEY = "gofer:accounts";
const MAX_ACCOUNTS = 3;

function loadAccounts(current: StoredAccount): StoredAccount[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed: StoredAccount[] = raw ? JSON.parse(raw) : [];
    const merged = [current, ...parsed.filter((a) => a.id !== current.id)];
    return merged.slice(0, MAX_ACCOUNTS);
  } catch { return [current]; }
}

function saveAccounts(accounts: StoredAccount[]) {
  try { localStorage.setItem(KEY, JSON.stringify(accounts.slice(0, MAX_ACCOUNTS))); } catch {}
}

export function AccountSwitcher({ current }: { current: StoredAccount }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [accounts, setAccounts] = useState<StoredAccount[]>([current]);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const loaded = loadAccounts(current);
    setAccounts(loaded);
    saveAccounts(loaded);
  }, [current.id, current.name, current.username, current.image]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Switch accounts: sign out of the current Telegram session, then start
   *  a fresh Telegram OIDC sign-in. Telegram shows its account picker, so
   *  the user picks the other account there — that's the only reliable
   *  web way (a site cannot silently impersonate another Telegram account). */
  async function switchTo(target: StoredAccount) {
    if (target.id === current.id) return;
    setBusyId(target.id);
    try {
      await authClient.signOut();
      toast.add({
        title: `Switching to ${target.username ? `@${target.username}` : target.name}`,
        description: "Pick that account in Telegram to finish switching.",
      });
      await authClient.signInWithTelegramOIDC({ callbackURL: "/profile" });
    } catch {
      toast.add({ title: "Could not start switching", description: "Please try again.", type: "error" });
      setBusyId(null);
      router.refresh();
    }
  }

  async function signInAnother() {
    if (accounts.length >= MAX_ACCOUNTS) {
      toast.add({ title: `You can keep up to ${MAX_ACCOUNTS} accounts here`, description: "Remove one before adding another.", type: "error" });
      return;
    }
    await authClient.signInWithTelegramOIDC({ callbackURL: "/profile" });
  }

  function remove(id: string) {
    if (id === current.id) { toast.add({ title: "You are signed in as this account", type: "error" }); return; }
    const next = accounts.filter((a) => a.id !== id);
    setAccounts(next);
    saveAccounts(next);
    toast.add({ title: "Account removed from this device", type: "success" });
  }

  const initials = current.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase() || "G";

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-full border bg-card py-1 pr-3 pl-1 text-xs font-bold hover:border-primary/50" aria-label="Switch account">
        <Avatar className="size-6"><AvatarImage src={current.image ?? undefined} alt="" /><AvatarFallback>{initials}</AvatarFallback></Avatar>
        Switch account
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-heading font-bold">Accounts</DialogTitle>
            <DialogDescription>
              Up to {MAX_ACCOUNTS} accounts on this device. Tap an account to switch — you will confirm in Telegram.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            {accounts.map((a) => (
              <div key={a.id} className={cn("flex items-center gap-3 rounded-xl border p-3", a.id === current.id && "border-primary/60 bg-primary/5")}>
                <Avatar className="size-10"><AvatarImage src={a.image ?? undefined} alt="" /><AvatarFallback>{a.name.slice(0, 2).toUpperCase()}</AvatarFallback></Avatar>
                <div className="min-w-0 flex-1 text-left">
                  <p className="truncate text-sm font-bold">{a.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{a.username ? `@${a.username}` : a.id}</p>
                </div>
                {a.id === current.id ? (
                  <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-primary"><IconCheck className="size-4" /> Active</span>
                ) : (
                  <span className="flex shrink-0 items-center gap-1">
                    <Button size="sm" onClick={() => switchTo(a)} disabled={busyId === a.id}>
                      {busyId === a.id ? "Switching…" : "Switch"}
                    </Button>
                    <Button variant="ghost" size="icon-sm" onClick={() => remove(a.id)} aria-label={`Remove ${a.name}`}>
                      <IconLogout className="size-4" />
                    </Button>
                  </span>
                )}
              </div>
            ))}
            <Button variant="outline" className="w-full" onClick={signInAnother} disabled={accounts.length >= MAX_ACCOUNTS}>
              <IconPlus className="mr-2 size-4" /> <IconBrandTelegram className="mr-1 size-4" /> Add another account
            </Button>
            <p className="text-center text-[11px] text-muted-foreground">Each account keeps its own wallet balance. Telegram decides which account you confirm with.</p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
