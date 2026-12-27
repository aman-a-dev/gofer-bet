import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-sidebar";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/?auth=1");
  if ((user.role ?? "USER").toUpperCase() !== "ADMIN") redirect("/");
  return <AdminShell>{children}</AdminShell>;
}
