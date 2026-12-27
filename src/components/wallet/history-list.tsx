"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { IconRefresh, IconArrowDownLeft, IconArrowUpRight, IconDeviceGamepad2 } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { formatETB, formatDateTime } from "@/lib/utils";

export interface HistoryItem {
  id: string;
  kind: "deposit" | "withdrawal" | "bet" | "win";
  label: string;
  sub: string;
  amount: number; // signed: + credit, - debit
  status?: string;
  date: string;
}

const FILTERS = [
  { value: "ALL", label: "All" },
  { value: "deposit", label: "Deposits" },
  { value: "withdrawal", label: "Withdrawals" },
  { value: "bet", label: "Bets" },
  { value: "win", label: "Wins" },
] as const;

export function HistoryList({ items }: { items: HistoryItem[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<string>("ALL");

  const filtered = useMemo(() => (filter === "ALL" ? items : items.filter((i) => i.kind === filter)), [items, filter]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <Tabs value={filter} onValueChange={(v) => setFilter(String(v))}>
          <TabsList className="max-w-full overflow-x-auto">
            {FILTERS.map((f) => <TabsTrigger key={f.value} value={f.value}>{f.label}</TabsTrigger>)}
          </TabsList>
        </Tabs>
        <Button variant="outline" size="icon" onClick={() => router.refresh()} aria-label="Refresh history"><IconRefresh className="size-4" /></Button>
      </div>

      {filtered.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon"><IconDeviceGamepad2 /></EmptyMedia>
            <EmptyTitle>No activity yet</EmptyTitle>
            <EmptyDescription>Deposits, withdrawals and game bets will appear here.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent><Button size="sm" onClick={() => router.refresh()}>Refresh</Button></EmptyContent>
        </Empty>
      ) : (
        <ul className="divide-y rounded-2xl border bg-card">
          {filtered.map((item) => {
            const positive = item.amount >= 0;
            const Icon = item.kind === "deposit" || item.kind === "win" ? IconArrowDownLeft : item.kind === "withdrawal" ? IconArrowUpRight : IconDeviceGamepad2;
            return (
              <li key={item.id} className="flex items-center gap-3 p-3.5">
                <span className={positive ? "flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary" : "flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground"}>
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{item.label}</p>
                  <p className="truncate text-xs text-muted-foreground">{item.sub} · {formatDateTime(item.date)}</p>
                </div>
                {item.status && <Badge variant={item.status === "PAID" || item.status === "APPROVED" ? "default" : item.status === "REJECTED" ? "destructive" : "secondary"}>{item.status}</Badge>}
                <span className={positive ? "text-sm font-bold text-primary" : "text-sm font-bold"}>{positive ? "+" : "−"}{formatETB(Math.abs(item.amount))}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
