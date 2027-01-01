import { CsaClient } from "./client";

/**
 * CSA env resolution. Primary names: CSA_KEY_ID / CSA_SECRET / CSA_BASE_URL.
 * Currency is fixed to ETB for Gofer Bet (account enabled in ETB); override
 * with CSA_CURRENCY only if the portal account default changes.
 */
export function csaEnv() {
  return {
    keyId: process.env.CSA_KEY_ID ?? "",
    secret: process.env.CSA_SECRET ?? "",
    baseUrl: process.env.CSA_BASE_URL ?? undefined,
    currency: (process.env.CSA_CURRENCY ?? "ETB").toUpperCase(),
    country: (process.env.CSA_COUNTRY ?? "ET").toUpperCase(),
  };
}

let client: CsaClient | null = null;

/**
 * Lazy singleton: constructing CsaClient throws when CSA keys are unset,
 * which would crash any Server Component importing actions — production
 * hides that as React error #441. Build on first real use instead.
 */
export function getCsa(): CsaClient {
  if (!client) {
    const env = csaEnv();
    client = new CsaClient({ keyId: env.keyId, secret: env.secret, baseUrl: env.baseUrl });
  }
  return client;
}
