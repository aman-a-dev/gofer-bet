"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";

/** Full-screen loader shown while the main page loads: a left-to-right
 *  progress line, then the whole layer slides up and unmounts. */
export function PageLoader() {
  const [progress, setProgress] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    let value = 0;
    const tick = setInterval(() => {
      value += Math.max(2, (92 - value) * 0.12);
      if (value >= 92) { value = 92; clearInterval(tick); }
      setProgress(Math.min(92, Math.round(value)));
    }, 90);
    const done = setTimeout(() => {
      clearInterval(tick);
      setProgress(100);
      setTimeout(() => setLeaving(true), 180);
      setTimeout(() => setGone(true), 750);
    }, 700);
    return () => { clearInterval(tick); clearTimeout(done); };
  }, []);

  if (gone) return null;

  return (
    <div aria-hidden className={cn("pointer-events-none fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background transition-transform duration-500 ease-in-out", leaving && "-translate-y-full")}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.png" alt="" className="mb-6 h-14 w-14 rounded-2xl object-contain" />
      <p className="font-heading text-sm font-bold tracking-wide">{APP_NAME}</p>
      <div className="mt-5 h-1 w-52 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary transition-[width] duration-150 ease-out" style={{ width: `${progress}%` }} />
      </div>
      <p className="mt-3 text-xs text-muted-foreground">{progress}%</p>
    </div>
  );
}
