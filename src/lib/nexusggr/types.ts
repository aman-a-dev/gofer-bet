/**
 * NexusGGR Seamless API — shared types
 * Outbound:  POST https://api.nexusggr.com   (agent_token)
 * Inbound:   POST https://{YOUR_SITE}/gold_api (agent_secret)  — user_balance / transaction
 */

// ---------------------------------------------------------------------------
// Base envelope
// ---------------------------------------------------------------------------

export interface BaseResponse {
  status: 0 | 1;
  code: number;
  msg: string;
}

export type GameType = 'slot' | 'live' | 'SB' | 'MN' | 'FH';

// ---------------------------------------------------------------------------
// provider_list
// ---------------------------------------------------------------------------

export interface Provider {
  code: string;
  name: string;
  type: string; // e.g. "slot" | "live" | "SB" | "MN" | "FH"
  /** 1 = Open, 0 = Maintenance */
  status: 0 | 1;
}

export interface ProviderListResponse extends BaseResponse {
  providers?: Provider[];
}

// ---------------------------------------------------------------------------
// game_list / game_list_v2
// ---------------------------------------------------------------------------

export interface GameBanners {
  portrait: string;
  landscape: string;
}

export interface GameV1 {
  id: number;
  game_code: string;
  game_name: string;
  banner: string;
  banners?: GameBanners;
  status: 0 | 1;
  bet_levels?: Record<string, number>;
}

export interface GameV2 {
  id: number;
  game_code: string;
  /** Localized names on v2; plain string for SPORTSBOOK / LOTTERY. */
  game_name: string | Record<string, string>;
  banner: string;
  banners?: GameBanners;
  status: 0 | 1;
  bet_levels?: Record<string, number>;
}

export interface GameListResponse extends BaseResponse {
  games?: GameV1[];
}

export interface GameListV2Response extends BaseResponse {
  games?: GameV2[];
}

// ---------------------------------------------------------------------------
// game_launch
// ---------------------------------------------------------------------------

export interface GameLaunchParams {
  user_code: string;
  provider_code: string;
  /** Optional for live lobby / SPORTSBOOK / LOTTERY (send "" or omit). */
  game_code?: string;
  lang: string;
  /** 0 = use user's configured RTP. >999 treated as 999. Slots only. */
  rtp?: number;
  /** Redirect on exit. Omit if none — empty string is rejected. */
  lobby_url?: string;
}

export interface GameLaunchResponse extends BaseResponse {
  fc_code?: string;
  launch_url?: string;
  token?: string;
}

// ---------------------------------------------------------------------------
// money_info
// ---------------------------------------------------------------------------

export interface AgentInfo {
  agent_code: string;
  balance: number;
}

export interface UserInfo {
  user_code: string;
  balance: number;
}

export interface MoneyInfoResponse extends BaseResponse {
  agent?: AgentInfo;
  user?: UserInfo;
  user_list?: UserInfo[];
}

// ---------------------------------------------------------------------------
// player_list
// ---------------------------------------------------------------------------

export interface PlayerEntry {
  user_code: string;
  provider_code: string;
  game_code: string;
  bet: number;
  balance: number;
  total_debit: number;
  total_credit: number;
  target_rtp: number;
  real_rtp: number;
  /** ms since epoch */
  updated_at: number;
}

export interface PlayerListResponse extends BaseResponse {
  data?: PlayerEntry[];
}

// ---------------------------------------------------------------------------
// get_game_log
// ---------------------------------------------------------------------------

export interface GameLogParams {
  user_code?: string;
  game_type: GameType | string;
  /** "yyyy-MM-dd HH:mm:ss" */
  start: string;
  /** "yyyy-MM-dd HH:mm:ss" */
  end: string;
  page?: number;
  perPage?: number;
}

export interface GameLogEntry {
  history_id: number;
  agent_code: string;
  user_code: string;
  provider_code: string;
  game_code: string;
  type: string;
  bet_money: number;
  win_money: number;
  txn_id: string;
  txn_type: TxnType;
  user_start_balance: number;
  user_end_balance: number;
  agent_start_balance: number;
  agent_end_balance: number;
  created_at: string;
  [key: string]: unknown;
}

export interface GameLogResponse extends BaseResponse {
  total_count?: number;
  page?: number;
  perPage?: number;
  /** Key matches requested game_type, e.g. `slot`, `live`, `SB`. */
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// get_game_history
// ---------------------------------------------------------------------------

export interface GameHistoryResponse extends BaseResponse {
  history_url?: string;
}

// ---------------------------------------------------------------------------
// control_rtp / control_users_rtp
// ---------------------------------------------------------------------------

export interface ControlRtpResponse extends BaseResponse {
  changed_rtp?: number;
}

// ---------------------------------------------------------------------------
// bonus_create / bonus_cancel / bonus_history
// ---------------------------------------------------------------------------

export interface BonusCreateParams {
  user_code: string;
  provider_code: string; // PRAGMATIC only for now
  game_code: string;
  bonus_id: string; // 1–36 chars, unique per agent
  max_bet: number; // integer >= 1
  amount: number; // > 0, ≤ 2 decimals
}

export interface BonusCreateResponse extends BaseResponse {
  bonus_id?: string;
  user_code?: string;
  provider_code?: string;
  game_code?: string;
  max_bet?: number;
  amount?: number;
}

export interface BonusCancelParams {
  user_code: string;
  game_code: string;
  bonus_id: string;
}

export interface BonusCancelResponse extends BaseResponse {
  bonus_id?: string;
  user_code?: string;
  provider_code?: string;
  game_code?: string;
  total_win?: number;
  canceled_money?: number;
}

export type BonusStatus = 'waiting' | 'running' | 'finished' | 'refused' | 'cancelled' | string;

export interface BonusEntry {
  bonus_id: string;
  user_code: string;
  provider_code: string;
  game_code: string;
  max_bet: number;
  amount: number;
  total_win: number;
  refund: number;
  status: BonusStatus;
  created_at: string;
  updated_at: string;
}

export interface BonusHistoryParams {
  user_code?: string;
  bonus_id?: string;
  /** ISO 8601 with tz, e.g. 2026-10-01T00:00:00Z */
  start?: string;
  end?: string;
  page: number;
  perPage: number; // 1–1000
}

export interface BonusHistoryResponse extends BaseResponse {
  total_count?: number;
  page?: number;
  perPage?: number;
  bonuses?: BonusEntry[];
}

// ---------------------------------------------------------------------------
// tour_create / tour_cancel / tour_history
// ---------------------------------------------------------------------------

export interface TourCreateParams {
  user_code: string;
  provider_code: string; // PRAGMATIC only for now
  game_code: string;
  bet_level: number; // 1 = min bet
  spin_count: number; // 1–1000
  amount: number; // ≥ 0, ≤ 2 decimals; tour pays ≤ amount, close to it
  /** ISO datetime, must be in the future */
  expiration_time: string;
  tour_id: string; // 1–36 chars
}

export interface TourCreateResponse extends BaseResponse {
  tour_id?: string;
  user_code?: string;
  provider_code?: string;
  game_code?: string;
  bet_level?: number;
  bet?: number;
  total_bet?: number;
  spin_count?: number;
  amount?: number;
  real_win?: number;
  expiration_time?: string;
}

export interface TourCancelResponse extends BaseResponse {
  tour_id?: string;
  user_code?: string;
  provider_code?: string;
  game_code?: string;
  rest_count?: number;
  total_win?: number;
  canceled_money?: number;
}

export type TourStatus =
  | 'active'
  | 'finished'
  | 'expiring'
  | 'expired'
  | 'cancelling'
  | 'cancelled'
  | 'failed'
  | string;

export interface TourEntry {
  tour_id: string;
  user_code: string;
  provider_code: string;
  game_code: string;
  bet_level: number;
  bet: number;
  total_bet: number;
  spin_count: number;
  rest_count: number;
  amount: number;
  real_win: number | null;
  total_win: number;
  status: TourStatus;
  expiration_time: string;
  created_at: string;
  updated_at: string;
}

export interface TourHistoryParams {
  user_code?: string;
  tour_id?: string;
  start?: string;
  end?: string;
  page: number;
  perPage: number;
}

export interface TourHistoryResponse extends BaseResponse {
  total_count?: number;
  page?: number;
  perPage?: number;
  tours?: TourEntry[];
}

// ---------------------------------------------------------------------------
// Inbound (Site Endpoint /gold_api) — what NexusGGR sends TO you
// ---------------------------------------------------------------------------

export type TxnType = 'debit' | 'credit' | 'debit_credit';

/** Fields inside slot / live / SB / MN / FH object. Key must match game_type. */
export interface GameTxnDetail {
  provider_code: string;
  game_code: string;
  type: string;
  bet_money: number;
  win_money: number;
  /** One bet. Shared by every inner spin of that bet. */
  round_id: number;
  /** Unique per transaction (inner spin). Deduplicate on THIS. */
  txn_id: string;
  /** @deprecated Oct 31 2026 — same value as txn_id. */
  txn_id_v2?: string;
  txn_type: TxnType;
  /** Only PRAGMATIC / PGSOFT. true on txn that ends the bet. */
  is_end?: boolean;
  // Free tour rounds only (all four together)
  tour_id?: string;
  tour_rest_count?: number;
  tour_total_win?: number;
  tour_end?: boolean;
  // Bonus rounds only (all three together)
  bonus_id?: string;
  bonus_total_win?: number;
  bonus_end?: boolean;
}

export interface SportsbookBetSlip {
  id: number;
  sportName: string;
  countryName: string;
  leagueName: string;
  matchName: string;
  homeTeam: string;
  awayTeam: string;
  marketName: string;
  oddName: string;
  oddRate: number;
  oddPoint: string;
}

export interface SportsbookInfo {
  couponCode: string;
  status: 'pending' | 'won' | 'lost' | 'cashedout' | 'canceled' | string;
  totalOdds: number;
  potentialWin: number;
  stake: number;
  payout: number;
  betslips: SportsbookBetSlip[];
  settlementData: Record<string, unknown>;
}

export interface UserBalanceRequest {
  method: 'user_balance';
  agent_code: string;
  agent_secret: string;
  user_code: string;
  user_token: string;
  game_code?: string;
}

export interface TransactionRequest {
  method: 'transaction';
  agent_code: string;
  agent_secret: string;
  agent_balance: number;
  user_code: string;
  /** May be missing/empty on a re-sent transaction. */
  user_token?: string;
  /** Balance as your site last returned it, BEFORE this txn. */
  user_balance: number;
  game_type: GameType;
  /** Stringified JSON — live & sportsbook only. */
  info?: string;
  slot?: GameTxnDetail;
  live?: GameTxnDetail;
  SB?: GameTxnDetail;
  MN?: GameTxnDetail;
  FH?: GameTxnDetail;
}

export type GoldApiRequest = UserBalanceRequest | TransactionRequest;

export interface GoldApiSuccess {
  status: 1;
  user_balance: number;
}

export interface GoldApiFailure {
  status: 0;
  msg?: string;
  user_balance?: number;
}

export type GoldApiResponse = GoldApiSuccess | GoldApiFailure;
