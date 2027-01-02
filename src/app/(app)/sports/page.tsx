import { redirect } from "next/navigation";
import { SportsBrowser } from "@/components/sports/sports-browser";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function SportsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/?auth=1");
  return (
    <main className="mx-auto w-full max-w-2xl">
      <SportsBrowser />
    </main>
  );
}
