"use client";

import { useEffect, useState } from "react";
import { IconBrandTelegram } from "@tabler/icons-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { authClient } from "@/lib/auth-client";
import { toast } from "@/components/ui/toast";

type OpenDetail = { message?: string };

/** Call from anywhere (client) to pop the sign-in dialog, e.g. before
 *  playing a game, depositing, withdrawing or opening the profile. */
export function openAuthDialog(message?: string) {
  window.dispatchEvent(new CustomEvent<OpenDetail>("gofer:open-auth", { detail: { message } }));
}

export function AuthDialog() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState<string>("Sign in to play games, deposit and withdraw.");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<OpenDetail>).detail;
      if (detail?.message) setMessage(detail.message);
      setOpen(true);
    };
    window.addEventListener("gofer:open-auth", handler);
    return () => window.removeEventListener("gofer:open-auth", handler);
  }, []);

  async function handleTelegram() {
    setLoading(true);
    try {
      const callbackURL = typeof window !== "undefined" ? window.location.pathname + window.location.search : "/";
      // better-auth-telegram OIDC flow (see .agents/teckstack/better-auth/SKILL.md)
      const result = await authClient.signInWithTelegramOIDC({ callbackURL });
      if (result?.error) {
        toast.add({ title: "Could not start Telegram sign-in", description: "Please try again.", type: "error" });
        setLoading(false);
      }
    } catch {
      toast.add({ title: "Could not start Telegram sign-in", description: "Please try again.", type: "error" });
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-center font-heading text-lg font-bold">Welcome to Gofer Bet</DialogTitle>
          <DialogDescription className="text-center">{message}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col items-center gap-4 py-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="Gofer Bet" className="h-16 w-16 rounded-2xl object-contain" />
          <Button className="w-full" size="lg" disabled={loading} onClick={handleTelegram}>
            {loading ? <Spinner className="mr-2" /> : <IconBrandTelegram className="mr-2 size-5" />}
            Continue with Telegram
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            By continuing you agree to play responsibly. Sign-in is secure via Telegram — we never see your password.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
