import { ERROR_CODES, type ErrorCode } from './error-code.ts';

export interface ErrorExtras {
  /** One message per invalid field, only for VALIDATION_FAILED. */
  errors?: Record<string, string>;
  /** Only for BID_TOO_LOW. */
  minimumNextBid?: number;
}

export class BusinessError extends Error {
  override readonly name = 'BusinessError';
  readonly code: ErrorCode;
  readonly extras: ErrorExtras;

  constructor(code: ErrorCode, extras: ErrorExtras = {}) {
    super(ERROR_CODES[code].detail);
    this.code = code;
    this.extras = extras;
  }
}
