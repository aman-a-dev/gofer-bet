"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IconRefresh } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";
import { listWithdrawals, reviewWithdrawal } from "@/actions/admin";
import { toast } from "@/components/ui/toast";
import { formatETB, formatDateTime } from "@/lib/utils";

type Row = Awaited<ReturnType<typeof listWithdrawals>>[number];
const FILTERS = ["ALL", "PENDING", "APPROVED", "PAID", "REJECTED"] as const;

export function WithdrawalsManager({ initial }: { initial: Row[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initial);
  const [filter, setFilter] = useState<string>("ALL");
  const [busyId, setBusyId] = useState<string | null>(null);

  async function changeFilter(v: string) {
    setFilter(v);
    setRows(await listWithdrawals(v === "ALL" ? undefined : v));
  }

  async function review(row: Row, status: "APPROVED" | "REJECTED" | "PAID") {
    setBusyId(row.id);
    const res = await reviewWithdrawal({ id: row.id, status });
    setBusyId(null);
    if (res.ok) {
      toast.add({ title: `Withdrawal ${status.toLowerCase()}`, type: "success" });
      setRows(await listWithdrawals(filter === "ALL" ? undefined : filter));
      router.refresh();
    } else toast.add({ title: res.error, type: "error" });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <Tabs value={filter} onValueChange={(v) => changeFilter(String(v))}>
          <TabsList className="max-w-full overflow-x-auto">
            {FILTERS.map((f) => <TabsTrigger key={f} value={f}>{f === "ALL" ? "All" : f}</TabsTrigger>)}
          </TabsList>
        </Tabs>
        <Button variant="outline" size="icon" onClick={() => changeFilter(filter)} aria-label="Refresh withdrawals"><IconRefresh className="size-4" /></Button>
      </div>

      {rows.length === 0 ? (
        <Empty className="border"><EmptyHeader><EmptyTitle>No withdrawals</EmptyTitle><EmptyDescription>Nothing in this state right now.</EmptyDescription></EmptyHeader></Empty>
      ) : (
        <ul className="flex flex-col gap-3">
          {rows.map((w) => (
            <li key={w.id} className="rounded-2xl border bg-card p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-heading text-base font-bold">{formatETB(w.amount)}</p>
                  <p className="text-sm text-muted-foreground">{w.user.name} · {w.user.telegramUsername ? `@${w.user.telegramUsername} · ` : ""}{w.user.email}</p>
                  <p className="text-sm">Pay via <strong>{w.payoutMethod}</strong> to <strong>{w.payoutName ?? "—"}</strong> · {w.payoutAccount}</p>
                  <p className="text-xs text-muted-foreground">{formatDateTime(w.createdAt)}{w.paidAt ? ` · paid ${formatDateTime(w.paidAt)}` : ""}{w.reviewNote ? ` · ${w.reviewNote}` : ""}</p>
                </div>
                <Badge variant={w.status === "PAID" ? "default" : w.status === "REJECTED" ? "destructive" : w.status === "APPROVED" ? "secondary" : "outline"}>{w.status}</Badge>
              </div>
              {w.status === "PENDING" && (
                <div className="mt-3 flex flex-wrap gap-2 border-t pt-3">
                  <Button size="sm" onClick={() => review(w, "APPROVED")} disabled={busyId === w.id}>{busyId === w.id && <Spinner className="mr-1 size-4" />}Approve</Button>
                  <Button size="sm" variant="outline" onClick={() => review(w, "PAID")} disabled={busyId === w.id}>Mark paid</Button>
                  <Button size="sm" variant="destructive" onClick={() => review(w, "REJECTED")} disabled={busyId === w.id}>Reject &amp; refund</Button>
                </div>
              )}
              {w.status === "APPROVED" && (
                <div className="mt-3 flex gap-2 border-t pt-3">
                  <Button size="sm" onClick={() => review(w, "PAID")} disabled={busyId === w.id}>{busyId === w.id && <Spinner className="mr-1 size-4" />}Mark paid</Button>
                  <Button size="sm" variant="destructive" onClick={() => review(w, "REJECTED")} disabled={busyId === w.id}>Reject &amp; refund</Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
