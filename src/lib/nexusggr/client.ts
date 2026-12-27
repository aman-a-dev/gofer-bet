import { NexusApiError, NexusTransportError, assertSuccess } from './errors';
import type { BaseResponse } from './types';
import type {
  BonusCancelParams,
  BonusCancelResponse,
  BonusCreateParams,
  BonusCreateResponse,
  BonusHistoryParams,
  BonusHistoryResponse,
  ControlRtpResponse,
  GameHistoryResponse,
  GameLaunchParams,
  GameLaunchResponse,
  GameListResponse,
  GameListV2Response,
  GameLogParams,
  GameLogResponse,
  MoneyInfoResponse,
  PlayerListResponse,
  ProviderListResponse,
  TourCancelResponse,
  TourCreateParams,
  TourCreateResponse,
  TourHistoryParams,
  TourHistoryResponse,
} from './types';

export interface NexusGGRClientOptions {
  agentCode: string;
  agentToken: string;
  /** Default https://api.nexusggr.com */
  baseUrl?: string;
  /** Per-request timeout ms. Default 15000. */
  timeoutMs?: number;
  /** Injectable fetch (tests / custom agents). Default global fetch. */
  fetchFn?: typeof fetch;
  /** Set false to return raw envelope instead of throwing NexusApiError. Default true (throw). */
  throwOnError?: boolean;
}

const DEFAULT_BASE = process.env.NEXUS_API_ENDPOINT ?? 'https://api.nexusggr.dev';

/**
 * Outbound client — YOU call NexusGGR.
 * All methods POST JSON to https://api.nexusggr.com with agent_code + agent_token.
 *
 * Seamless note: this client does NOT create users / deposit / withdraw —
 * those are Transfer-only (7770415 for Seamless agents). Your wallet is the
 * source of truth; NexusGGR reads it via the inbound /gold_api webhook.
 */
export class NexusGGRClient {
  private readonly agentCode: string;
  private readonly agentToken: string;
  private readonly baseUrl: string;
  private readonly timeoutMs: number;
  private readonly fetchFn: typeof fetch;
  private readonly throwOnError: boolean;

  constructor(opts: NexusGGRClientOptions) {
    if (!opts.agentCode) throw new Error('agentCode is required');
    if (!opts.agentToken) throw new Error('agentToken is required');
    this.agentCode = opts.agentCode;
    this.agentToken = opts.agentToken;
    this.baseUrl = (opts.baseUrl ?? DEFAULT_BASE).replace(/\/+$/, '');
    this.timeoutMs = opts.timeoutMs ?? 15_000;
    this.fetchFn = opts.fetchFn ?? globalThis.fetch.bind(globalThis);
    this.throwOnError = opts.throwOnError ?? true;
  }

  // -- core -----------------------------------------------------------------

  private async call<T extends { status: number; code: number; msg: string }>(
    method: string,
    extra: Record<string, unknown> = {},
  ): Promise<T> {
    const body = {
      method,
      agent_code: this.agentCode,
      agent_token: this.agentToken,
      ...extra,
    };

    let res: Response;
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), this.timeoutMs);
      try {
        res = await this.fetchFn(this.baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(body),
          signal: ctrl.signal,
        });
      } finally {
        clearTimeout(timer);
      }
    } catch (e) {
      throw new NexusTransportError(`Network error calling ${method}: ${String(e)}`, { cause: e });
    }

    if (!res.ok) {
      // Docs: every JSON answer is HTTP 200; invalid JSON body → 400; blocked IP → no answer.
      throw new NexusTransportError(`HTTP ${res.status} calling ${method}`, { httpStatus: res.status });
    }

    let json: T;
    try {
      json = (await res.json()) as T;
    } catch (e) {
      throw new NexusTransportError(`Invalid JSON response calling ${method}`, { cause: e });
    }

    if (this.throwOnError) assertSuccess(json as BaseResponse);
    return json;
  }

  /** Raw escape hatch for any method not wrapped yet. */
  callRaw<T extends { status: number; code: number; msg: string }>(
    method: string,
    params: Record<string, unknown> = {},
  ): Promise<T> {
    return this.call<T>(method, params);
  }

  // -- catalogue --------------------------------------------------------------

  /** Rate limit: 1/sec. */
  providerList(): Promise<ProviderListResponse> {
    return this.call<ProviderListResponse>('provider_list');
  }

  /** Rate limit: 1/sec. All providers. */
  gameList(providerCode: string): Promise<GameListResponse> {
    return this.call<GameListResponse>('game_list', { provider_code: providerCode });
  }

  /** Localized game_name. Providers: PRAGMATIC, PGSOFT, REELKINGDOM, FATPANDA, HABANERO, CQ9. */
  gameListV2(providerCode: string): Promise<GameListV2Response> {
    return this.call<GameListV2Response>('game_list_v2', { provider_code: providerCode });
  }

  // -- launch -----------------------------------------------------------------

  gameLaunch(params: GameLaunchParams): Promise<GameLaunchResponse> {
    const extra: Record<string, unknown> = { ...params };
    // Empty lobby_url is rejected (7770400) — omit instead of sending "".
    if (extra['lobby_url'] === '' || extra['lobby_url'] == null) delete extra['lobby_url'];
    if (extra['game_code'] === undefined) delete extra['game_code'];
    return this.call<GameLaunchResponse>('game_launch', extra);
  }

  /** SPORTSBOOK launch: provider_code=SPORTSBOOK, game_code="". */
  launchSportsbook(params: { user_code: string; lang: string; lobby_url?: string }) {
    return this.gameLaunch({ ...params, provider_code: 'SPORTSBOOK', game_code: '' });
  }

  // -- balances (read-only in Seamless; balances live on YOUR site) -----------

  moneyInfo(userCode?: string): Promise<MoneyInfoResponse> {
    if (userCode) return this.call<MoneyInfoResponse>('money_info', { user_code: userCode });
    return this.call<MoneyInfoResponse>('money_info');
  }

  moneyInfoAllUsers(): Promise<MoneyInfoResponse> {
    return this.call<MoneyInfoResponse>('money_info', { all_users: true });
  }

  // -- live players / RTP -------------------------------------------------------

  playerList(): Promise<PlayerListResponse> {
    return this.call<PlayerListResponse>('player_list');
  }

  controlRtp(params: { provider_code: string; user_code: string; rtp: number }): Promise<ControlRtpResponse> {
    return this.call<ControlRtpResponse>('control_rtp', params);
  }

  /** NOTE: user_codes must be a stringified JSON array — handled for you here. */
  controlUsersRtp(userCodes: string[], rtp: number): Promise<ControlRtpResponse> {
    return this.call<ControlRtpResponse>('control_users_rtp', {
      user_codes: JSON.stringify(userCodes),
      rtp,
    });
  }

  // -- history ------------------------------------------------------------------

  /** Rate limit: 1/min. Response key = game_type (slot/live/SB/...). */
  getGameLog(params: GameLogParams): Promise<GameLogResponse> {
    return this.call<GameLogResponse>('get_game_log', {
      ...params,
      page: params.page ?? 0,
      perPage: params.perPage ?? 1000,
    });
  }

  /** Provider-hosted history URL. PRAGMATIC slot only (else 7770407). */
  getGameHistory(params: {
    user_code: string;
    provider_code: string;
    game_code: string;
  }): Promise<GameHistoryResponse> {
    return this.call<GameHistoryResponse>('get_game_history', params);
  }

  // -- bonus (PRAGMATIC only for now) -------------------------------------------

  bonusCreate(params: BonusCreateParams): Promise<BonusCreateResponse> {
    return this.call<BonusCreateResponse>('bonus_create', { ...params });
  }

  bonusCancel(params: BonusCancelParams): Promise<BonusCancelResponse> {
    return this.call<BonusCancelResponse>('bonus_cancel', { ...params });
  }

  bonusHistory(params: BonusHistoryParams): Promise<BonusHistoryResponse> {
    return this.call<BonusHistoryResponse>('bonus_history', { ...params });
  }

  // -- free tour (PRAGMATIC only for now) ----------------------------------------

  tourCreate(params: TourCreateParams): Promise<TourCreateResponse> {
    return this.call<TourCreateResponse>('tour_create', { ...params });
  }

  tourCancel(tourId: string): Promise<TourCancelResponse> {
    return this.call<TourCancelResponse>('tour_cancel', { tour_id: tourId });
  }

  tourHistory(params: TourHistoryParams): Promise<TourHistoryResponse> {
    return this.call<TourHistoryResponse>('tour_history', { ...params });
  }
}

export { NexusApiError, NexusTransportError };
