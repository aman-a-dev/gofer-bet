import { listWithdrawals } from "@/actions/admin";
import { WithdrawalsManager } from "@/components/admin/withdrawals-manager";

export const dynamic = "force-dynamic";

export default async function AdminWithdrawalsPage() {
  const rows = await listWithdrawals();
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-heading text-xl font-bold">Withdrawals</h1>
        <p className="text-sm text-muted-foreground">Approve, mark paid after sending manually, or reject to refund the wallet instantly.</p>
      </div>
      <WithdrawalsManager initial={rows} />
    </div>
  );
}
