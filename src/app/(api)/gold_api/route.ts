import { createGoldApiHandler } from "@/lib/nexusggr/webhook";
import { seamlessWallet } from "@/lib/wallet";
import { nexusEnv } from "@/lib/nexusggr/env";

/**
 * NexusGGR Seamless site endpoint. In the Nexus panel set your Site
 * Endpoint to this domain (without /gold_api — Nexus appends it).
 * Must answer within 5 seconds; logic lives in src/lib/wallet.ts.
 */
const { agentSecret, agentCode } = nexusEnv();
const handler = createGoldApiHandler({
  agentSecret,
  agentCode: agentCode || undefined,
  wallet: seamlessWallet,
  onError: (err) => console.error("[gold_api]", err),
});

export async function POST(req: Request) {
  let body: unknown;
  try { body = await req.json(); }
  catch { return Response.json({ status: 0, msg: "INVALID_JSON" }, { status: 400 }); }
  const res = await handler(body);
  return Response.json(res);
}
