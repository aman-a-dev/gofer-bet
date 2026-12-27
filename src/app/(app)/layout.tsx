import { TopNav } from "@/components/common/top-nav";
import { BottomNav } from "@/components/common/bottom-nav";
import { getCurrentUser } from "@/lib/session";
import { toNumber } from "@/lib/utils";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  return (
    <div className="flex min-h-dvh flex-col">
      <TopNav balance={user ? toNumber(user.balance) : 0} />
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-24">{children}</div>
      <BottomNav />
    </div>
  );
}
