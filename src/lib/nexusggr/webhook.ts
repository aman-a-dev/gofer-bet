import { InsufficientFundsError } from './errors.js';
import type {
  GameTxnDetail,
  GoldApiRequest,
  GoldApiResponse,
  TransactionRequest,
  UserBalanceRequest,
} from './types.js';

export interface SeamlessWallet {
  /** Current balance for user. Return 0 if user doesn't exist / has no funds yet. */
  getBalance(userCode: string): Promise<number> | number;
  /**
   * Apply a transaction atomically and return the NEW balance.
   *
   * MUST be idempotent on detail.txn_id:
   *  - timeouts / 5xx on your side → NexusGGR re-sends with same txn_id.
   *  - check "already processed?" inside the same DB transaction as the balance update.
   *
   * Math (use txn_type, not just bet/win):
   *   debit:         balance -= bet_money
   *   credit:        balance += win_money
   *   debit_credit:  balance -= bet_money; balance += win_money
   * Free-tour rounds have bet_money = 0 → credit only (nothing to debit).
   *
   * Throw InsufficientFundsError to refuse a bet-bearing txn (status: 0).
   * Throw anything else → status: 0 INTERNAL_ERROR (txn stays "unknown", may re-send).
   */
  applyTransaction(args: {
    userCode: string;
    userToken?: string;
    gameType: TransactionRequest['game_type'];
    detail: GameTxnDetail;
    /** Parsed `info` for live/SB (original string in raw.info). */
    info: unknown;
    raw: TransactionRequest;
  }): Promise<number> | number;
}

export interface WebhookOptions {
  /** Agent secret from API Settings. Requests with wrong secret are refused. */
  agentSecret: string;
  agentCode?: string;
  wallet: SeamlessWallet;
  onError?: (err: unknown, req: GoldApiRequest) => void;
  onLog?: (event: string, data: unknown) => void;
}

/**
 * Framework-agnostic handler for POST /gold_api.
 * Wire it into Express / Fastify / Hono / raw http — see examples/.
 *
 * NexusGGR requires an answer within 5 seconds (2xx + JSON).
 * Keep getBalance/applyTransaction fast; do heavy work after responding.
 */
export function createGoldApiHandler(opts: WebhookOptions) {
  const { agentSecret, agentCode, wallet, onError, onLog } = opts;

  return async function handleGoldApi(body: unknown): Promise<GoldApiResponse> {
    const req = body as GoldApiRequest;

    try {
      if (!req || typeof req !== 'object') {
        return { status: 0, msg: 'INVALID_REQUEST' };
      }
      if (req.agent_secret !== agentSecret) {
        onLog?.('auth_failed', { method: req.method, agent_code: req.agent_code });
        return { status: 0, msg: 'INVALID_AGENT_SECRET' };
      }
      if (agentCode && req.agent_code !== agentCode) {
        return { status: 0, msg: 'INVALID_AGENT' };
      }

      if (req.method === 'user_balance') {
        const balance = await wallet.getBalance(req.user_code);
        return { status: 1, user_balance: finiteOr0(balance) };
      }

      if (req.method === 'transaction') {
        const detail = pickDetail(req);
        if (!detail) {
          onLog?.('missing_game_detail', { game_type: req.game_type, user_code: req.user_code });
          return { status: 0, msg: 'MISSING_GAME_DETAIL' };
        }
        const info = parseInfo(req);
        const newBalance = await wallet.applyTransaction({
          userCode: req.user_code,
          userToken: req.user_token,
          gameType: req.game_type,
          detail,
          info,
          raw: req,
        });
        return { status: 1, user_balance: finiteOr0(newBalance) };
      }

      return { status: 0, msg: 'UNKNOWN_METHOD' };
    } catch (err) {
      onError?.(err, req);
      if (err instanceof InsufficientFundsError) {
        return { status: 0, msg: err.message || 'INSUFFICIENT_USER_FUNDS' };
      }
      return { status: 0, msg: 'INTERNAL_ERROR' };
    }
  };
}

/** The game object key must match game_type: slot→slot, SB→SB, etc. */
export function pickDetail(req: TransactionRequest): GameTxnDetail | undefined {
  const key = req.game_type as keyof TransactionRequest;
  const v = req[key];
  return v && typeof v === 'object' ? (v as GameTxnDetail) : undefined;
}

export function parseInfo(req: TransactionRequest): unknown {
  if (!req.info) return undefined;
  try {
    return JSON.parse(req.info) as unknown;
  } catch {
    return req.info; // keep raw string if it isn't JSON
  }
}

function finiteOr0(n: number): number {
  return typeof n === 'number' && Number.isFinite(n) ? n : 0;
}

/** Parse typed live/SB info helpers. */
export function parseSportsbookInfo(req: TransactionRequest) {
  return parseInfo(req) as import('./types.js').SportsbookInfo | undefined;
}

// Re-export request types for handler implementers
export type { GoldApiRequest, TransactionRequest, UserBalanceRequest };
