import { ERROR_CODES, type ErrorCode } from './error-code.ts';

export class BusinessError extends Error {
  override readonly name = 'BusinessError';
  readonly code: ErrorCode;
  /** One message per invalid field, only for VALIDATION_FAILED. */
  readonly errors: Record<string, string> | undefined;

  constructor(code: ErrorCode, errors?: Record<string, string>) {
    super(ERROR_CODES[code].detail);
    this.code = code;
    this.errors = errors;
  }
}
