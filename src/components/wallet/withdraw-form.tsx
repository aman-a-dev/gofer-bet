"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Spinner } from "@/components/ui/spinner";
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { PaymentMethodSelect } from "@/components/wallet/payment-method-select";
import { requestWithdrawal } from "@/actions/user";
import { toast } from "@/components/ui/toast";
import { MIN_WITHDRAWAL_AMOUNT, PAYMENTMETHOD, type PaymentProviderKey } from "@/lib/constants";
import { formatETB } from "@/lib/utils";

export function WithdrawForm({ balance }: { balance: number }) {
  const router = useRouter();
  const [amount, setAmount] = useState("");
  const [name, setName] = useState("");
  const [account, setAccount] = useState("");
  const [method, setMethod] = useState<PaymentProviderKey>("TELEBIRR");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parsed = Number(amount);
  const amountValid = Number.isFinite(parsed) && parsed >= MIN_WITHDRAWAL_AMOUNT;
  const insufficient = Number.isFinite(parsed) && parsed > 0 && parsed > balance;
  const methodLabel = PAYMENTMETHOD.find((m) => m.bank === method)?.label ?? method;

  function openConfirm(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!amountValid) { setError(`Minimum withdrawal is ${MIN_WITHDRAWAL_AMOUNT} Br.`); return; }
    if (insufficient) { setError("Your balance is less than that amount."); return; }
    if (name.trim().length < 2) { setError("Enter the receiver's full name."); return; }
    if (account.trim().length < 6) { setError("Enter the receiver account / phone number."); return; }
    setConfirmOpen(true);
  }

  async function submit() {
    setLoading(true);
    const res = await requestWithdrawal({ amount: parsed, payoutName: name.trim(), payoutAccount: account.trim(), payoutMethod: method });
    setLoading(false);
    setConfirmOpen(false);
    if (res.ok) {
      toast.add({ title: "Withdrawal requested", description: "We will review and pay it shortly.", type: "success" });
      setAmount(""); setName(""); setAccount("");
      router.refresh();
    } else {
      setError(res.error);
      toast.add({ title: "Withdrawal failed", description: res.error, type: "error" });
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-2xl border bg-card p-4">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Available balance</p>
        <p className="mt-1 font-heading text-2xl font-bold">{formatETB(balance)}</p>
        <p className="text-xs text-muted-foreground">Minimum withdrawal {MIN_WITHDRAWAL_AMOUNT} Br. Requests are reviewed by our team before payout.</p>
      </div>

      {error && <Alert variant="destructive"><AlertTitle>Check the form</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>}

      <form onSubmit={openConfirm} className="flex flex-col gap-4 rounded-2xl border bg-card p-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="payout-method">Payout method</Label>
          <PaymentMethodSelect value={method} onChange={setMethod} disabled={loading} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="payout-name">Receiver name</Label>
          <Input id="payout-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name on the account" required disabled={loading} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="payout-account">Receiver account / phone</Label>
          <Input id="payout-account" value={account} onChange={(e) => setAccount(e.target.value)} placeholder="09…" inputMode="tel" required disabled={loading} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="amount">Amount (Br)</Label>
          <Input id="amount" type="number" min={MIN_WITHDRAWAL_AMOUNT} step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={`${MIN_WITHDRAWAL_AMOUNT} or more`} required disabled={loading} aria-invalid={insufficient || undefined} />
          {insufficient && <p className="text-xs font-medium text-destructive">Your balance ({formatETB(balance)}) is less than that amount.</p>}
        </div>
        <Button type="submit" size="lg" disabled={loading}>Review withdrawal</Button>
      </form>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-heading font-bold">Confirm withdrawal</AlertDialogTitle>
            <AlertDialogDescription>
              Send <strong>{formatETB(parsed || 0)}</strong> via <strong>{methodLabel}</strong> to <strong>{name}</strong> ({account})?
              The amount will leave your wallet now and be paid after review.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)} disabled={loading}>Cancel</Button>
            <Button onClick={submit} disabled={loading}>{loading && <Spinner className="mr-2" />}Confirm &amp; submit</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
