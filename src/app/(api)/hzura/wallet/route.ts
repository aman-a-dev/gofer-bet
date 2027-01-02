import { HzuraClient } from "@/lib/hzura/client";
import { hzuraEnv } from "@/lib/hzura/env";
import { handleHzuraWallet } from "@/lib/hzura/wallet";
import type { HzuraWalletCallback } from "@/lib/hzura/types";

/**
 * HZURA seamless wallet callback — set this URL in the HZURA back office:
 *   https://<your-domain>/hzura/wallet
 * HZURA POSTs BALANCE/DEBIT/CREDIT/ROLLBACK and expects HTTP 200
 * {balance:"12.50", transaction_id} within 3.5s. Refusals are 4xx
 * {error, message}. Signature: X-Hzura-Signature =
 * hex(HMAC_SHA256(HZURA_CALLBACK_SECRET, X-Hzura-Timestamp + "." + rawBody)), <=300s old.
 * Transfer-wallet accounts do NOT use this route (they call POST /api/v1/casino/wallet).
 */
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const rawBody = await req.text();
  const { callbackSecret } = hzuraEnv();
  const timestamp = req.headers.get("x-hzura-timestamp");
  const signature = req.headers.get("x-hzura-signature");
  if (!HzuraClient.verifyWebhook(callbackSecret, timestamp, signature, rawBody)) {
    return Response.json({ error: "invalid_request", message: "Invalid signature" }, { status: 401 });
  }
  let cb: HzuraWalletCallback;
  try { cb = JSON.parse(rawBody) as HzuraWalletCallback; }
  catch { return Response.json({ error: "invalid_request", message: "Invalid JSON" }, { status: 400 }); }
  if (!cb || typeof cb.player_id !== "string" || typeof cb.operation !== "string") {
    return Response.json({ error: "invalid_request", message: "Invalid callback" }, { status: 400 });
  }
  const out = await handleHzuraWallet(cb);
  return Response.json(out.body, { status: out.httpStatus });
}
