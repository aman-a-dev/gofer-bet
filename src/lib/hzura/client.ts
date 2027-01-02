import { createHmac, timingSafeEqual } from "node:crypto";
import {
  HzuraApiError,
  type HzuraCategoriesResponse,
  type HzuraCricketResultsResponse,
  type HzuraEventDetails,
  type HzuraGamesResponse,
  type HzuraLaunchRequest,
  type HzuraLaunchResponse,
  type HzuraProvidersResponse,
  type HzuraSportEvent,
  type HzuraSportsResponse,
  type HzuraTransferRequest,
  type HzuraTransferResponse,
  type HzuraTvResponse,
} from "./types";

/**
 * HZURA REST client — operator -> HZURA.
 * Base: https://api.hzura.com/api/v1 (sandbox https://api-int.hzura.com/api/v1).
 * Auth: Authorization: Bearer <apiKey> on every call except GET /health.
 * The calling server's public IP must be allow-listed by HZURA.
 */
export interface HzuraClientOptions {
  apiKey: string;
  baseUrl?: string;
  timeoutMs?: number;
  fetchFn?: typeof fetch;
}

export const HZURA_DEFAULT_BASE = "https://api.hzura.com/api/v1";

export class HzuraClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly timeoutMs: number;
  private readonly fetchFn: typeof fetch;

  constructor(opts: HzuraClientOptions) {
    if (!opts.apiKey) throw new Error("HZURA_API_KEY is required");
    this.apiKey = opts.apiKey;
    this.baseUrl = (opts.baseUrl ?? HZURA_DEFAULT_BASE).replace(/\/+$/, "");
    this.timeoutMs = opts.timeoutMs ?? 15_000;
    this.fetchFn = opts.fetchFn ?? globalThis.fetch.bind(globalThis);
  }

  /** Verify a seamless wallet callback: X-Hzura-Signature = hex(HMAC_SHA256(secret, timestamp + "." + rawBody)), <=300s old. */
  static verifyWebhook(secret: string, timestamp: string | null, signature: string | null, rawBody: string, nowMs = Date.now()): boolean {
    if (!secret || !timestamp || !signature) return false;
    const ts = Number(timestamp);
    if (!Number.isFinite(ts) || Math.abs(nowMs / 1000 - ts) > 300) return false;
    const expected = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex");
    const a = Buffer.from(expected);
    const b = Buffer.from(signature.toLowerCase());
    return a.length === b.length && timingSafeEqual(a, b);
  }

  private async request<T>(method: "GET" | "POST", path: string, payload?: unknown, auth = true): Promise<T> {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), this.timeoutMs);
    let res: Response;
    try {
      res = await this.fetchFn(this.baseUrl + path, {
        method,
        body: payload ? JSON.stringify(payload) : undefined,
        headers: {
          Accept: "application/json",
          ...(payload ? { "Content-Type": "application/json" } : {}),
          ...(auth ? { Authorization: `Bearer ${this.apiKey}` } : {}),
        },
        signal: ctrl.signal,
        cache: "no-store",
      });
    } catch {
      throw new HzuraApiError("TRANSPORT_ERROR", `Network error calling HZURA ${method} ${path}`, 0);
    } finally {
      clearTimeout(timer);
    }
    let json: unknown;
    try {
      json = await res.json();
    } catch {
      throw new HzuraApiError("INVALID_JSON", `Invalid JSON from HZURA ${method} ${path}`, res.status);
    }
    if (!res.ok) {
      const err = (json ?? {}) as { error?: string; message?: string };
      const retryAfter = Number(res.headers.get("Retry-After") ?? "") || null;
      throw new HzuraApiError(err.error ?? "HZURA_ERROR", err.message ?? `HZURA HTTP ${res.status}`, res.status, retryAfter);
    }
    return json as T;
  }

  /** GET /health — public, no key. {status:"ok"|"degraded"} */
  health(): Promise<{ status: string }> {
    return this.request<{ status: string }>("GET", "/health", undefined, false);
  }

  // ---- Casino -------------------------------------------------------------
  providers(): Promise<HzuraProvidersResponse> {
    return this.request<HzuraProvidersResponse>("GET", "/casino/providers");
  }

  categories(): Promise<HzuraCategoriesResponse> {
    return this.request<HzuraCategoriesResponse>("GET", "/casino/categories");
  }

  /** GET /casino/games — paginated, most popular first. limit 1-100. */
  games(filter?: {
    provider?: string; category?: string; search?: string;
    page?: number; limit?: number; currency?: string; language?: string; device?: string;
  }): Promise<HzuraGamesResponse> {
    const q = new URLSearchParams();
    if (filter?.provider) q.set("provider", filter.provider);
    if (filter?.category) q.set("category", filter.category);
    if (filter?.search) q.set("search", filter.search);
    if (filter?.page) q.set("page", String(filter.page));
    if (filter?.limit) q.set("limit", String(filter.limit));
    if (filter?.currency) q.set("currency", filter.currency);
    if (filter?.language) q.set("language", filter.language);
    if (filter?.device) q.set("device", filter.device);
    const qs = q.toString();
    return this.request<HzuraGamesResponse>("GET", `/casino/games${qs ? `?${qs}` : ""}`);
  }

  /** POST /casino/games/{gameId}/launch — first launch registers player_id. Returns {url} (use exactly). */
  launchGame(gameId: string, body: HzuraLaunchRequest): Promise<HzuraLaunchResponse> {
    return this.request<HzuraLaunchResponse>("POST", `/casino/games/${encodeURIComponent(gameId)}/launch`, body);
  }

  /** POST /casino/wallet — TRANSFER wallet accounts only. Idempotent by transaction_id. */
  transferWallet(body: HzuraTransferRequest): Promise<HzuraTransferResponse> {
    return this.request<HzuraTransferResponse>("POST", "/casino/wallet", body);
  }

  // ---- Sports (read-only feed) --------------------------------------------
  sports(): Promise<HzuraSportsResponse> {
    return this.request<HzuraSportsResponse>("GET", "/sports");
  }

  sportEvents(sport: string): Promise<HzuraSportEvent[]> {
    return this.request<HzuraSportEvent[]>("GET", `/${encodeURIComponent(sport)}/events`);
  }

  sportEvent(sport: string, eventId: number | string): Promise<HzuraEventDetails> {
    return this.request<HzuraEventDetails>("GET", `/${encodeURIComponent(sport)}/events/${encodeURIComponent(String(eventId))}`);
  }

  sportsTv(matchId: number | string): Promise<HzuraTvResponse> {
    return this.request<HzuraTvResponse>("GET", `/sports/tv?matchId=${encodeURIComponent(String(matchId))}`);
  }

  requestCricketResult(eventId: string, marketId: string): Promise<{ ok: boolean; status: string }> {
    return this.request<{ ok: boolean; status: string }>("POST", "/cricket/results/request", { eventId, marketId });
  }

  cricketResults(eventId: string): Promise<HzuraCricketResultsResponse> {
    return this.request<HzuraCricketResultsResponse>("GET", `/cricket/results?eventId=${encodeURIComponent(eventId)}`);
  }
}
