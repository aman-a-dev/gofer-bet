import { createHmac, timingSafeEqual } from "node:crypto";
import {
  CsaApiError,
  type CsaAccount,
  type CsaCurrenciesResponse,
  type CsaGamesResponse,
  type CsaPlayer,
  type CsaPlayerResponse,
  type CsaRoundsResponse,
  type CsaSessionParams,
  type CsaSessionResponse,
  type CsaStudiosResponse,
  type CsaTransactionLookup,
} from "./types";

/**
 * CSA (Casino Software Aggregator) REST client — operator -> CSA.
 * Every request: X-Key-Id / X-Timestamp / X-Signature headers where
 * signature = hex(HMAC_SHA256(secret, timestamp + "\n" + METHOD + "\n" + path + "\n" + body)).
 * Credentials come from env only: CSA_KEY_ID, CSA_SECRET, CSA_BASE_URL (optional).
 */
export interface CsaClientOptions {
  keyId: string;
  secret: string;
  baseUrl?: string;
  timeoutMs?: number;
  fetchFn?: typeof fetch;
}

export const CSA_DEFAULT_BASE = "https://api.casinosoftwareaggregator.com";

export class CsaClient {
  private readonly keyId: string;
  private readonly secret: string;
  private readonly baseUrl: string;
  private readonly timeoutMs: number;
  private readonly fetchFn: typeof fetch;

  constructor(opts: CsaClientOptions) {
    if (!opts.keyId) throw new Error("CSA_KEY_ID is required");
    if (!opts.secret) throw new Error("CSA_SECRET is required");
    this.keyId = opts.keyId;
    this.secret = opts.secret;
    this.baseUrl = (opts.baseUrl ?? CSA_DEFAULT_BASE).replace(/\/+$/, "");
    this.timeoutMs = opts.timeoutMs ?? 15_000;
    this.fetchFn = opts.fetchFn ?? globalThis.fetch.bind(globalThis);
  }

  static sign(secret: string, timestamp: string, method: string, path: string, body: string): string {
    return createHmac("sha256", secret).update(`${timestamp}\n${method}\n${path}\n${body}`).digest("hex");
  }

  /** Verify an inbound wallet webhook: X-CSA-Signature = hex(HMAC_SHA256(secret, timestamp + "." + rawBody)), <=60s old. */
  static verifyWebhook(secret: string, timestamp: string | null, signature: string | null, rawBody: string, nowMs = Date.now()): boolean {
    if (!secret || !timestamp || !signature) return false;
    const ts = Number(timestamp);
    if (!Number.isFinite(ts) || Math.abs(nowMs / 1000 - ts) > 60) return false;
    const expected = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex");
    const a = Buffer.from(expected);
    const b = Buffer.from(signature.toLowerCase());
    return a.length === b.length && timingSafeEqual(a, b);
  }

  private async request<T>(method: "GET" | "POST", path: string, payload?: unknown): Promise<T> {
    const body = payload ? JSON.stringify(payload) : "";
    const ts = Math.floor(Date.now() / 1000).toString();
    const sig = CsaClient.sign(this.secret, ts, method, path, body);
    let res: Response;
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), this.timeoutMs);
      try {
        res = await this.fetchFn(this.baseUrl + path, {
          method,
          body: body || undefined,
          headers: {
            "Content-Type": "application/json",
            "X-Key-Id": this.keyId,
            "X-Timestamp": ts,
            "X-Signature": sig,
          },
          signal: ctrl.signal,
        });
      } finally {
        clearTimeout(timer);
      }
    } catch {
      throw new CsaApiError("TRANSPORT_ERROR", `Network error calling CSA ${method} ${path}`, 0);
    }
    let json: unknown;
    try {
      json = await res.json();
    } catch {
      throw new CsaApiError("INVALID_JSON", `Invalid JSON from CSA ${method} ${path}`, res.status);
    }
    if (!res.ok) {
      const err = (json ?? {}) as { error?: string; message?: string };
      throw new CsaApiError(err.error ?? "CSA_ERROR", err.message ?? `CSA HTTP ${res.status}`, res.status);
    }
    return json as T;
  }

  /** GET /v1/games — filters: ?studio= & ?category= */
  games(filter?: { studio?: string; category?: string }): Promise<CsaGamesResponse> {
    const q = new URLSearchParams();
    if (filter?.studio) q.set("studio", filter.studio);
    if (filter?.category) q.set("category", filter.category);
    const qs = q.toString();
    return this.request<CsaGamesResponse>("GET", `/v1/games${qs ? `?${qs}` : ""}`);
  }

  /** GET /v1/studios */
  studios(): Promise<CsaStudiosResponse> {
    return this.request<CsaStudiosResponse>("GET", "/v1/studios");
  }

  /** GET /v1/currencies */
  currencies(): Promise<CsaCurrenciesResponse> {
    return this.request<CsaCurrenciesResponse>("GET", "/v1/currencies");
  }

  /** GET /v1/account — prepaid credit / wallet URL */
  account(): Promise<CsaAccount> {
    return this.request<CsaAccount>("GET", "/v1/account");
  }

  /** POST /v1/players — create-or-ensure a player (player_id + currency). */
  createPlayer(player: CsaPlayer): Promise<CsaPlayerResponse> {
    return this.request<CsaPlayerResponse>("POST", "/v1/players", player);
  }

  /** POST /v1/sessions — real-money launch, returns launch_url. */
  createSession(params: CsaSessionParams): Promise<CsaSessionResponse> {
    return this.request<CsaSessionResponse>("POST", "/v1/sessions", params);
  }

  /** POST /v1/demo — demo/fun launch (games with demo=true). */
  createDemoSession(params: Omit<CsaSessionParams, "email" | "phone">): Promise<CsaSessionResponse> {
    return this.request<CsaSessionResponse>("POST", "/v1/demo", params);
  }

  /** GET /v1/players/{player_id}/rounds */
  playerRounds(playerId: string, query?: { currency?: string; from?: string; to?: string; limit?: number; offset?: number }): Promise<CsaRoundsResponse> {
    const q = new URLSearchParams();
    if (query?.currency) q.set("currency", query.currency);
    if (query?.from) q.set("from", query.from);
    if (query?.to) q.set("to", query.to);
    if (query?.limit != null) q.set("limit", String(query.limit));
    if (query?.offset != null) q.set("offset", String(query.offset));
    const qs = q.toString();
    return this.request<CsaRoundsResponse>("GET", `/v1/players/${encodeURIComponent(playerId)}/rounds${qs ? `?${qs}` : ""}`);
  }

  /** GET /v1/transactions/{transaction_id} */
  transaction(transactionId: string): Promise<CsaTransactionLookup> {
    return this.request<CsaTransactionLookup>("GET", `/v1/transactions/${encodeURIComponent(transactionId)}`);
  }
}
