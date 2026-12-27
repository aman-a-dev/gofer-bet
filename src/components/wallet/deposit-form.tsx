"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IconClipboardCopy, IconCheck } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Spinner } from "@/components/ui/spinner";
import { verifyDeposit } from "@/actions/user";
import { toast } from "@/components/ui/toast";
import { ACTIVE_PAYMENT_METHOD, MIN_DEPOSIT_AMOUNT, PAYMENT_GUIDE_HTML } from "@/lib/constants";
import { formatETB } from "@/lib/utils";

export function DepositForm() {
  const router = useRouter();
  const [sms, setSms] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const method = ACTIVE_PAYMENT_METHOD;

  async function copyNumber() {
    if (!method.receiverAccount) return;
    try { await navigator.clipboard.writeText(method.receiverAccount); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch {}
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setLoading(true); setError(null); setDone(null);
    const res = await verifyDeposit({ smsText: sms });
    setLoading(false);
    if (res.ok) {
      setDone(res.data.amount);
      toast.add({ title: "Deposit credited", description: `${formatETB(res.data.amount)} added to your wallet.`, type: "success" });
      setSms("");
      router.refresh();
    } else {
      setError(res.error);
      toast.add({ title: "Deposit not verified", description: res.error, type: "error" });
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-2xl border bg-card p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Send to {method.label}</p>
            <p className="mt-1 font-heading text-lg font-bold">{method.receiverName}</p>
            <p className="text-sm font-semibold text-primary">{method.receiverAccount}</p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={copyNumber}>
            {copied ? <IconCheck className="mr-1 size-4" /> : <IconClipboardCopy className="mr-1 size-4" />} {copied ? "Copied" : "Copy"}
          </Button>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Minimum deposit <strong className="text-foreground">{MIN_DEPOSIT_AMOUNT} Br</strong>. Send first, then paste the confirmation SMS below.</p>
      </div>

      {error && (
        <Alert variant="destructive"><AlertTitle>Could not verify</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>
      )}
      {done != null && (
        <Alert><AlertTitle>Deposit credited</AlertTitle><AlertDescription>{formatETB(done)} has been added to your wallet balance.</AlertDescription></Alert>
      )}

      <form onSubmit={submit} className="flex flex-col gap-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor="sms">Confirmation SMS</Label>
          <Textarea id="sms" value={sms} onChange={(e) => setSms(e.target.value)} placeholder="Paste the full SMS from your banking app here — it contains the receipt link…" rows={5} required disabled={loading} />
          <p className="text-xs text-muted-foreground">We extract the receipt link, verify it at the bank (receiver + amount), and reject receipts older than 30 minutes.</p>
        </div>
        <Button type="submit" size="lg" disabled={loading || sms.trim().length < 8}>
          {loading && <Spinner className="mr-2" />} Verify deposit
        </Button>
      </form>

      <details className="rounded-2xl border bg-card p-4">
        <summary className="cursor-pointer text-sm font-bold">How to deposit</summary>
        <div className="mt-3 text-sm [&_ol]:list-decimal [&_ol]:pl-5 [&_strong]:font-semibold" dangerouslySetInnerHTML={{ __html: PAYMENT_GUIDE_HTML }} />
      </details>
    </div>
  );
}
