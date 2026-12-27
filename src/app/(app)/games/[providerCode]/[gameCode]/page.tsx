import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { GameLaunch } from "@/components/games/game-launch";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function GamePage({ params }: { params: Promise<{ providerCode: string; gameCode: string }> }) {
  const { providerCode, gameCode } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/?auth=1");

  const decodedCode = gameCode === "lobby" ? "" : decodeURIComponent(gameCode);
  const game = decodedCode
    ? await prisma.game.findFirst({ where: { gameCode: decodedCode, provider: { code: decodeURIComponent(providerCode) } }, include: { provider: true } })
    : null;

  const gameName = game?.name ?? (decodedCode || decodeURIComponent(providerCode));

  return <GameLaunch providerCode={decodeURIComponent(providerCode)} gameCode={decodedCode} gameName={gameName} />;
}
