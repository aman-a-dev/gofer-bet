import { redirect } from "next/navigation";
import { EventOdds } from "@/components/sports/event-odds";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function SportEventPage({
  params,
}: {
  params: Promise<{ sport: string; eventId: string }>;
}) {
  const { sport, eventId } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/?auth=1");
  return (
    <main className="mx-auto w-full max-w-2xl">
      <EventOdds sportKey={decodeURIComponent(sport)} eventId={decodeURIComponent(eventId)} />
    </main>
  );
}
