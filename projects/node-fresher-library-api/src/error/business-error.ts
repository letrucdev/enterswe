import { ERROR_CODES, type ErrorCode } from './error-code.ts';

export class BusinessError extends Error {
  readonly code: ErrorCode;

  constructor(code: ErrorCode) {
    super(ERROR_CODES[code].detail);
    this.name = 'BusinessError';
    this.code = code;
  }
}
