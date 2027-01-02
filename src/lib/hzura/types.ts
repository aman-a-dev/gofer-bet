/**
 * HZURA API v1 — types.
 * Source: .agents/external-api/skill-hzura.md + https://www.hzura.com/developers
 * Base: https://api.hzura.com/api/v1 (sandbox: https://api-int.hzura.com/api/v1)
 * Auth: Authorization: Bearer <HZURA_API_KEY> (or X-Api-Key), server IP allow-listed.
 * Errors: { error: string, message: string } — branch on `error`, never `message`.
 */

export class HzuraApiError extends Error {
  readonly code: string;
  readonly httpStatus: number;
  readonly retryAfter: number | null;
  constructor(code: string, message: string, httpStatus: number, retryAfter: number | null = null) {
    super(message);
    this.name = "HzuraApiError";
    this.code = code;
    this.httpStatus = httpStatus;
    this.retryAfter = retryAfter;
  }
}

// ---------------------------------------------------------------------------
// Casino
// ---------------------------------------------------------------------------

export interface HzuraProvider { id: string; name: string; image?: string }
export interface HzuraProvidersResponse { data: HzuraProvider[] }

export interface HzuraCategory { id: string; name: string }
export interface HzuraCategoriesResponse { data: HzuraCategory[] }

export interface HzuraGameImage { type: string; url: string }
export interface HzuraGameRef { id: string; name?: string }

export interface HzuraGame {
  id: string;
  name: string;
  provider_id: string;
  provider_name?: string;
  category?: string;
  categories?: HzuraGameRef[];
  description?: string | null;
  images?: HzuraGameImage[];
  supported_devices?: string[];
  client_types?: string[];
  supported_currencies?: HzuraGameRef[];
  languages?: HzuraGameRef[];
  demo_support?: boolean;
  free_round_support?: boolean;
  rtp?: string | number | null;
  volatility?: string | null;
  features?: string[];
  themes?: string[];
  release_date?: string | null;
  popularity_rank?: number | null;
}

export interface HzuraGamesResponse {
  data: HzuraGame[];
  pagination?: { page: number; limit: number; total: number; total_pages: number };
}

export interface HzuraLaunchRequest {
  player_id: string;
  currency?: string;
  language?: string;
  device?: "desktop" | "mobile";
  mode?: "real" | "demo";
  display_name?: string;
  return_url?: string;
}
export interface HzuraLaunchResponse { url: string }

// Transfer wallet (operator -> HZURA, POST /api/v1/casino/wallet)
export type HzuraTransferOperation = "BALANCE" | "CREDIT" | "DEBIT" | "ROLLBACK";
export interface HzuraTransferRequest {
  player_id: string;
  operation: HzuraTransferOperation;
  transaction_id?: string;
  amount?: string;
  currency?: string;
  reference_transaction_id?: string;
}
export interface HzuraTransferResponse {
  operation: string;
  status: string; // "success" | "rolled_back"
  currency: string;
  balance: string;
  transaction_id?: string;
}

// Seamless wallet (HZURA -> operator callback, POST /hzura/wallet)
export type HzuraWalletOperation = "BALANCE" | "DEBIT" | "CREDIT" | "ROLLBACK";
export interface HzuraWalletCallback {
  operation: HzuraWalletOperation;
  player_id: string;
  currency: string;
  transaction_id?: string;
  reference_transaction_id?: string;
  amount?: string;
  reason?: string; // BET | WIN | REWARD | REFUND (informational)
  round_id?: string;
  game_id?: string;
  round_completed?: boolean;
  bonus?: { type?: string; promo_code?: string; bet_amount?: string | number; [k: string]: unknown };
  [k: string]: unknown;
}

// ---------------------------------------------------------------------------
// Sports (read-only data feed — NOT a turnkey sportsbook; no bet placement)
// ---------------------------------------------------------------------------

export interface HzuraSport { key: string; name: string }
export interface HzuraSportsResponse { sports: HzuraSport[] }

export interface HzuraSportEvent {
  gmid: number;
  ename?: string;
  etid?: number | string;
  status?: string;
  [k: string]: unknown;
}

export interface HzuraPriceSize { price: number; size: number }
export interface HzuraRunner {
  selectionId?: string | number;
  runnerName?: string;
  status?: string;
  price1?: number;
  ex?: { availableToBack?: HzuraPriceSize[]; availableToLay?: HzuraPriceSize[] };
  [k: string]: unknown;
}
export interface HzuraFancySection {
  name?: string; nat?: string; gstatus?: string; status?: string;
  [k: string]: unknown;
}
export interface HzuraMarket {
  marketId?: string | number;
  mid?: string | number;
  marketName?: string;
  gtype?: string;
  status?: string;
  runners?: HzuraRunner[];
  section?: HzuraFancySection[];
  [k: string]: unknown;
}
export interface HzuraEventDetails {
  sport: string;
  event_id: number;
  event: HzuraSportEvent;
  odds: HzuraMarket[];
}
export interface HzuraTvResponse { tvUrl: string }

export interface HzuraCricketResult {
  marketId: string;
  marketName?: string;
  gtype?: string;
  status: "pending" | "declared" | "void" | string;
  result: { type: string; value: string } | null;
  requestedAt?: string | null;
  declaredAt?: string | null;
}
export interface HzuraCricketResultsResponse {
  eventId: string;
  eventName?: string;
  results: HzuraCricketResult[];
}
