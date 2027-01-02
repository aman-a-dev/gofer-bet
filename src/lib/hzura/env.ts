import { HzuraClient } from "./client";

/**
 * HZURA env resolution.
 *  HZURA_API_KEY      required (server-only; sandbox keys start hz_int_)
 *  HZURA_BASE_URL     optional — default https://api.hzura.com/api/v1;
 *                     sandbox: https://api-int.hzura.com/api/v1
 *  HZURA_CALLBACK_SECRET  required for the SEAMLESS wallet webhook
 *                     (signs X-Hzura-Signature); unused in transfer mode
 *  HZURA_WALLET_MODE  "seamless" (default, operator balance) | "transfer"
 *  HZURA_CURRENCY     default ETB; HZURA_LANGUAGE default en-US
 */
export function hzuraEnv() {
  return {
    apiKey: process.env.HZURA_API_KEY ?? "",
    baseUrl: process.env.HZURA_BASE_URL ?? undefined,
    callbackSecret: process.env.HZURA_CALLBACK_SECRET ?? "",
    walletMode: (process.env.HZURA_WALLET_MODE ?? "seamless").toLowerCase() === "transfer" ? "transfer" : "seamless",
    currency: (process.env.HZURA_CURRENCY ?? "ETB").toUpperCase(),
    language: process.env.HZURA_LANGUAGE ?? "en-US",
  };
}

let client: HzuraClient | null = null;

/** Lazy singleton (constructing throws when the key is unset — build on first real use). */
export function getHzura(): HzuraClient {
  if (!client) {
    const env = hzuraEnv();
    client = new HzuraClient({ apiKey: env.apiKey, baseUrl: env.baseUrl });
  }
  return client;
}
