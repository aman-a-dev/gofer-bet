import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { GameLaunch } from "@/components/games/game-launch";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function GamePage({
  params,
  searchParams,
}: {
  params: Promise<{ gameId: string }>;
  searchParams: Promise<{ demo?: string }>;
}) {
  const { gameId } = await params;
  const { demo } = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/?auth=1");

  const hzuraGameId = decodeURIComponent(gameId);
  let game = null as Awaited<ReturnType<typeof prisma.game.findUnique>> | null;
  try {
    game = await prisma.game.findUnique({ where: { hzuraGameId } });
  } catch (err) {
    console.error("[game] lookup failed:", err);
  }

  return (
    <GameLaunch
      hzuraGameId={hzuraGameId}
      gameName={game?.name ?? hzuraGameId}
      demo={demo === "1" || demo === "true"}
    />
  );
}
