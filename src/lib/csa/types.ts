/**
 * Casino Software Aggregator (CSA) API v1 — types.
 * Source: .agents/external-api/casinosoftwareaggregator/ + https://casinosoftwareaggregator.com/docs/
 * Base: https://api.casinosoftwareaggregator.com/v1 — HMAC-SHA256 signed headers.
 * Money in wallet callbacks / history: integer minor units (2.50 -> 250).
 */

export type CsaCategory =
  | "slots" | "live" | "crash" | "table" | "instant" | "bingo"
  | "keno" | "fishing" | "virtual" | "sportsbook" | "other";

export interface CsaGameImages { landscape?: string; square?: string; portrait?: string }

export interface CsaGame {
  game_id: string;
  name: string;
  studio: string;
  studio_name: string;
  category: CsaCategory | string;
  mobile: boolean;
  demo: boolean;
  new: boolean;
  featured: boolean;
  images: CsaGameImages;
  studio_logo?: string;
}

export interface CsaGamesResponse { total: number; games: CsaGame[] }

export interface CsaStudio {
  studio: string;
  name: string;
  logo?: string;
  games: number;
}

export interface CsaStudiosResponse { total: number; studios: CsaStudio[] }

export interface CsaCurrenciesResponse {
  default: string;
  currencies: string[];
  settlement: string;
  /** decimals per currency, e.g. { USD: 2, VND: 0 } */
  minor_units: Record<string, number>;
}

export interface CsaAccount {
  company: string;
  status: string;
  credit: number;
  settlement_currency: string;
  low_credit_alert: number;
  default_currency: string;
  wallet_url: string;
}

export interface CsaPlayer {
  player_id: string;
  currency: string;
  email?: string;
  phone?: string;
  country?: string;
  first_name?: string;
  last_name?: string;
}

export interface CsaPlayerResponse {
  player_id: string;
  currency: string;
  created_at?: string;
}

export type CsaDevice = "desktop" | "mobile";

export interface CsaSessionParams {
  player_id: string;
  game_id: string;
  currency?: string;
  email?: string;
  phone?: string;
  country?: string;
  lang?: string;
  device?: CsaDevice;
  return_url?: string;
}

export interface CsaSessionResponse {
  session_id: string;
  launch_url: string;
  player_id: string;
  currency: string;
  demo: boolean;
}

export interface CsaRound {
  round_id: string;
  game_id: string;
  game_name: string;
  currency: string;
  bet: number;
  win: number;
  net: number;
  legs: number;
  rolled_back: boolean;
  started_at: string;
  ended_at: string;
}

export interface CsaRoundsResponse {
  player_id: string;
  total: number;
  limit: number;
  offset: number;
  rounds: CsaRound[];
}

export interface CsaTransactionLookup {
  transaction_id: string;
  status: "ok" | "refused" | "error" | string;
  [key: string]: unknown;
}

/** Inbound wallet webhook (CSA -> operator). POST JSON to /csa/wallet. */
export type CsaWalletWebhookType = "balance" | "debit" | "credit";

export interface CsaWalletWebhook {
  type: CsaWalletWebhookType;
  player_id: string;
  currency: string;
  timestamp: number;
  /** debit/credit only */
  transaction_id?: string;
  /** minor units, integer */
  amount?: number;
  /** informational only (bet/win/free_spin/jackpot/...) — never reject on it */
  reason?: string;
  rollback?: boolean;
  round_id?: string;
  game_id?: string;
}

export type CsaWalletStatus = "OK" | "INSUFFICIENT_FUNDS" | "ERROR";

export interface CsaWalletResponse {
  status: CsaWalletStatus;
  /** minor units after the movement (ETB: x100) */
  balance?: number;
}

export class CsaApiError extends Error {
  readonly code: string;
  readonly httpStatus: number;
  constructor(code: string, message: string, httpStatus: number) {
    super(message);
    this.name = "CsaApiError";
    this.code = code;
    this.httpStatus = httpStatus;
  }
}
