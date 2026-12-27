import { redirect } from "next/navigation";
import { WithdrawForm } from "@/components/wallet/withdraw-form";
import { getCurrentUser } from "@/lib/session";
import { toNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function WithdrawPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/?auth=1");
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <div>
        <h1 className="font-heading text-xl font-bold">Withdraw</h1>
        <p className="text-sm text-muted-foreground">Paid manually after review — usually within a few hours.</p>
      </div>
      <WithdrawForm balance={toNumber(user.balance)} />
    </main>
  );
}
