import { STATUS_CODES } from 'node:http';
import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import type { Response } from 'express';
import type { DatabaseError } from 'pg';
import { type Observable, throwError } from 'rxjs';
import { QueryFailedError } from 'typeorm';
import { BusinessError, type ErrorExtras } from './business-error.ts';
import { ERROR_CODES, type ErrorCode } from './error-code.ts';

interface Problem extends ErrorExtras {
  status: number;
  detail: string;
  code?: ErrorCode;
}

const INTEGRITY_VIOLATION_CLASS = '23';

/** Two parallel requests can both pass the check in a service. The constraint then names the rule. */
const CODE_BY_CONSTRAINT: Record<string, ErrorCode | undefined> = {
  uq_bid_idempotency_key: 'IDEMPOTENCY_KEY_REUSED',
};

const INTERNAL_ERROR: Problem = { status: 500, detail: 'Something went wrong, try again later' };

/** The only place that turns errors into responses, as Problem Details (RFC 9457). */
@Catch()
export class ProblemFilter implements ExceptionFilter {
  private readonly logger = new Logger(ProblemFilter.name);

  catch(error: unknown, host: ArgumentsHost): Observable<never> | void {
    // #region not-http
    // A Kafka message has no response to write. The error goes on, so the message is delivered again.
    if (host.getType() !== 'http') {
      this.logger.error(error);
      return throwError(() => error);
    }
    // #endregion not-http
    const response = host.switchToHttp().getResponse<Response>();
    const problem = this.toProblem(error);
    if (response.headersSent) {
      response.destroy();
      return;
    }
    response
      .status(problem.status)
      .type('application/problem+json')
      .json({ title: STATUS_CODES[problem.status], ...problem });
  }

  private toProblem(error: unknown): Problem {
    if (error instanceof BusinessError) {
      return fromCode(error.code, error.extras);
    }
    if (error instanceof HttpException) {
      return { status: error.getStatus(), detail: error.message };
    }
    if (error instanceof QueryFailedError) {
      const { code = '', constraint = 'unknown' } = error.driverError as DatabaseError;
      if (code.startsWith(INTEGRITY_VIOLATION_CLASS)) {
        const known = CODE_BY_CONSTRAINT[constraint];
        if (!known) {
          this.logger.warn(`Unmapped constraint violated: ${constraint}`);
        }
        return fromCode(known ?? 'DATA_CONFLICT');
      }
    }
    this.logger.error(error);
    return INTERNAL_ERROR;
  }
}

function fromCode(code: ErrorCode, extras: ErrorExtras = {}): Problem {
  return { ...ERROR_CODES[code], code, ...extras };
}
