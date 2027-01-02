"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IconRefresh } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Spinner } from "@/components/ui/spinner";
import { syncCatalogue, syncSports, setGameOnline, setProviderOnline } from "@/actions/admin";
import { toast } from "@/components/ui/toast";

export interface AdminGameRow { id: string; name: string; hzuraGameId: string; banner: string | null; isOnline: boolean; providerCode: string; providerName: string; }
export interface AdminProviderRow { id: string; code: string; name: string; isOnline: boolean; gameCount: number; }

export function CatalogueSyncButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function sync() {
    setBusy(true);
    const res = await syncCatalogue();
    setBusy(false);
    if (res.ok) { toast.add({ title: "Catalogue synced", description: `${res.data.providers} providers · ${res.data.games} games.`, type: "success" }); router.refresh(); }
    else toast.add({ title: res.error, type: "error" });
  }
  return <Button onClick={sync} disabled={busy}>{busy ? <Spinner className="mr-2 size-4" /> : <IconRefresh className="mr-2 size-4" />}Sync from HZURA</Button>;
}

export function SportsSyncButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function sync() {
    setBusy(true);
    const res = await syncSports();
    setBusy(false);
    if (res.ok) { toast.add({ title: "Sports synced", description: `${res.data.sports} sports · ${res.data.events} events.`, type: "success" }); router.refresh(); }
    else toast.add({ title: res.error, type: "error" });
  }
  return <Button onClick={sync} disabled={busy} variant="outline">{busy ? <Spinner className="mr-2 size-4" /> : <IconRefresh className="mr-2 size-4" />}Sync sports feed</Button>;
}

export function GameOnlineToggle({ game }: { game: AdminGameRow }) {
  const router = useRouter();
  const [on, setOn] = useState(game.isOnline);
  async function toggle(v: boolean) {
    setOn(v);
    const res = await setGameOnline(game.id, v);
    if (res.ok) toast.add({ title: v ? "Game online" : "Game in maintenance", type: "success" });
    else { setOn(!v); toast.add({ title: res.error, type: "error" }); }
    router.refresh();
  }
  return <Switch checked={on} onCheckedChange={toggle} aria-label={`Toggle ${game.name}`} />;
}

export function ProviderOnlineToggle({ provider }: { provider: AdminProviderRow }) {
  const router = useRouter();
  const [on, setOn] = useState(provider.isOnline);
  async function toggle(v: boolean) {
    setOn(v);
    const res = await setProviderOnline(provider.id, v);
    if (res.ok) toast.add({ title: v ? "Provider online" : "Provider in maintenance", type: "success" });
    else { setOn(!v); toast.add({ title: res.error, type: "error" }); }
    router.refresh();
  }
  return <Switch checked={on} onCheckedChange={toggle} aria-label={`Toggle ${provider.name}`} />;
}

export function ProviderTypeBadge({ category }: { category: string }) {
  return <Badge variant="secondary">{category}</Badge>;
}
