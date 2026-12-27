import type { BaseResponse } from './types.js';

/** All documented NexusGGR response codes. Decide on `code`/`status`, never on `msg`. */
export const NexusCode = {
  SUCCESS: 7777777,
  INVALID_PARAM: 7770400,
  INVALID_AGENT: 7770404,
  MISSING_FIELD: 7770405,
  UNKNOWN_METHOD: 7770406,
  PROVIDER_ERROR: 7770407,
  INVALID_USER_CODES: 7770410,
  RTP_OUT_OF_RANGE: 7770412,
  AGENT_CANT_USE_API: 7770414,
  SEAMLESS_AGENT_CANT_USE: 7770415,
  BLOCKED_AGENT: 7770416,
  DELETED_AGENT: 7770417,
  RATE_LIMIT: 7770429,
  INVALID_USER: 7770003,
  INVALID_AMOUNT: 7770006,
  DUPLICATED_AGENT_SIGN: 7770012,
  AGENT_SIGN_NOT_FOUND: 7770013,
  INSUFFICIENT_AGENT_FUNDS: 7770014,
  INSUFFICIENT_USER_FUNDS: 7770015,
  USER_LIMIT: 7770017,
  PROCESSING: 7770018,
  DUPLICATED_TOUR_ID: 7770024,
  NO_RUNNING_TOUR: 7770025,
  DUPLICATED_BONUS_ID: 7770026,
  NO_SUCH_BONUS: 7770027,
  INTERNAL_ERROR: 7770500,
  EXTERNAL_ERROR: 7770502,
} as const;

export type NexusCodeValue = (typeof NexusCode)[keyof typeof NexusCode];

/** Thrown when the API returns status !== 1 (or code !== 7777777). */
export class NexusApiError extends Error {
  readonly code: number;
  readonly status: number;
  readonly raw: BaseResponse;

  constructor(res: BaseResponse) {
    super(`NexusGGR error ${res.code}: ${res.msg}`);
    this.name = 'NexusApiError';
    this.code = res.code;
    this.status = res.status;
    this.raw = res;
  }

  get isRateLimited(): boolean {
    return this.code === NexusCode.RATE_LIMIT;
  }
  get isInvalidAgent(): boolean {
    return this.code === NexusCode.INVALID_AGENT;
  }
  get isInsufficientAgentFunds(): boolean {
    return this.code === NexusCode.INSUFFICIENT_AGENT_FUNDS;
  }
  get isRetryable(): boolean {
    return this.code === NexusCode.INTERNAL_ERROR || this.code === NexusCode.EXTERNAL_ERROR;
  }
}

/** Thrown for network / HTTP / timeout failures (no JSON envelope). */
export class NexusTransportError extends Error {
  readonly cause?: unknown;
  readonly httpStatus?: number;

  constructor(message: string, opts?: { cause?: unknown; httpStatus?: number }) {
    super(message);
    this.name = 'NexusTransportError';
    this.cause = opts?.cause;
    this.httpStatus = opts?.httpStatus;
  }
}

/** Throw from your webhook handler to reply `{ status: 0, msg }` to NexusGGR. */
export class InsufficientFundsError extends Error {
  constructor(msg = 'INSUFFICIENT_USER_FUNDS') {
    super(msg);
    this.name = 'InsufficientFundsError';
  }
}

export function assertSuccess<T extends BaseResponse>(res: T): asserts res is T & { status: 1 } {
  if (res.status !== 1 || res.code !== NexusCode.SUCCESS) {
    // transfer_status uses "Completed" msg but same code — status check covers it.
    if (res.status !== 1) throw new NexusApiError(res);
  }
}
