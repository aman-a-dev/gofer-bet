import { redirect } from "next/navigation";
import { DepositForm } from "@/components/wallet/deposit-form";
import { getCurrentUser } from "@/lib/session";
import { formatETB, toNumber } from "@/lib/utils";
import { MIN_DEPOSIT_AMOUNT } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function DepositPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/?auth=1");
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <div>
        <h1 className="font-heading text-xl font-bold">Deposit</h1>
        <p className="text-sm text-muted-foreground">Balance {formatETB(toNumber(user.balance))} · minimum {MIN_DEPOSIT_AMOUNT} Br</p>
      </div>
      <DepositForm />
    </main>
  );
}
