import { CsaClient } from "@/lib/csa/client";
import { csaEnv } from "@/lib/csa/env";
import { handleCsaWallet } from "@/lib/csa/wallet";
import type { CsaWalletWebhook } from "@/lib/csa/types";

/**
 * CSA wallet webhook — set this URL in the CSA portal:
 *   https://<your-domain>/csa/wallet
 * CSA POSTs JSON for balance/debit/credit and expects HTTP 200
 * {status:"OK"|"INSUFFICIENT_FUNDS"|"ERROR", balance:<minor units>} within 8s.
 * Signature: X-CSA-Signature = hex(HMAC_SHA256(CSA_SECRET, X-CSA-Timestamp + "." + rawBody)), <=60s old.
 */
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const rawBody = await req.text();
  const { secret } = csaEnv();
  const timestamp = req.headers.get("x-csa-timestamp");
  const signature = req.headers.get("x-csa-signature");

  if (!CsaClient.verifyWebhook(secret, timestamp, signature, rawBody)) {
    return Response.json({ status: "ERROR" });
  }

  let webhook: CsaWalletWebhook;
  try {
    webhook = JSON.parse(rawBody) as CsaWalletWebhook;
  } catch {
    return Response.json({ status: "ERROR" });
  }
  if (!webhook || typeof webhook.player_id !== "string" || typeof webhook.type !== "string") {
    return Response.json({ status: "ERROR" });
  }

  const res = await handleCsaWallet(webhook);
  return Response.json(res);
}
