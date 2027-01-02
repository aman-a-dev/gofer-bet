"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { IconArrowLeft, IconRefresh, IconExternalLink } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { launchGame } from "@/actions/user";
import { toast } from "@/components/ui/toast";
import { APP_NAME } from "@/lib/constants";

export function GameLaunch({ hzuraGameId, gameName, demo = false }: { hzuraGameId: string; gameName: string; demo?: boolean }) {
  const router = useRouter();
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  const launch = useCallback(async () => {
    setLoading(true);
    setError(null);
    const device = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches ? "mobile" : "desktop";
    const res = await launchGame(hzuraGameId, { demo, device });
    if (res.ok) {
      setUrl(res.data.launchUrl);
    } else {
      setError(res.error);
      toast.add({ title: "Could not launch game", description: res.error, type: "error" });
    }
    setLoading(false);
  }, [hzuraGameId, demo]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void launch();
  }, [launch]);

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <div className="fixed inset-x-0 top-0 z-50 flex h-14 items-center justify-between border-b bg-card/90 px-4 backdrop-blur">
        <div className="flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="" className="h-8 w-8 rounded-lg object-contain" />
          <div className="leading-tight">
            <p className="text-sm font-bold">{APP_NAME}</p>
            <p className="max-w-[45vw] truncate text-[11px] text-muted-foreground">{gameName}{demo ? " · Demo" : ""}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {url && (
            <a href={url} target="_blank" rel="noreferrer" className="rounded-full p-2 text-muted-foreground transition hover:bg-accent hover:text-accent-foreground" aria-label="Open game full screen">
              <IconExternalLink className="size-5" />
            </a>
          )}
          <Button variant="secondary" size="sm" onClick={() => router.push("/")}><IconArrowLeft className="mr-1 size-4" /> Back</Button>
        </div>
      </div>

      <div className="flex flex-1 flex-col pt-14">
        {loading ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3">
            <Spinner className="size-8 text-primary" />
            <p className="text-sm font-semibold">Launching {gameName}…</p>
            <p className="text-xs text-muted-foreground">Opening your wallet session securely.</p>
          </div>
        ) : error || !url ? (
          <div className="flex flex-1 items-center justify-center p-4">
            <Empty className="border bg-card">
              <EmptyHeader>
                <EmptyMedia variant="icon"><IconRefresh /></EmptyMedia>
                <EmptyTitle>Game did not load</EmptyTitle>
                <EmptyDescription>{error ?? "Please try again."}</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <div className="flex gap-2">
                  <Button size="sm" onClick={launch}>Retry</Button>
                  <Link href="/" className="inline-flex h-8 items-center rounded-lg border px-3 text-sm font-medium transition hover:bg-accent">Back to games</Link>
                </div>
              </EmptyContent>
            </Empty>
          </div>
        ) : (
          <motion.iframe
            key={url}
            src={url}
            title={gameName}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="min-h-[calc(100dvh-3.5rem)] w-full flex-1 border-0 bg-muted"
            allow="autoplay; fullscreen; camera; microphone"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          />
        )}
      </div>
    </div>
  );
}
