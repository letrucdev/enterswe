import { STATUS_CODES } from 'node:http';
import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import type { Response } from 'express';
import type { DatabaseError } from 'pg';
import { QueryFailedError } from 'typeorm';
import { BusinessError } from './business-error.ts';
import { ERROR_CODES, type ErrorCode } from './error-code.ts';

interface Problem {
  status: number;
  detail: string;
  code?: ErrorCode;
  errors?: Record<string, string>;
}

// #region constraints
const INTEGRITY_VIOLATION_CLASS = '23';

/** Two parallel requests can both pass the check in a service. The constraint then names the rule. */
const CODE_BY_CONSTRAINT: Record<string, ErrorCode | undefined> = {
  uq_account_email: 'EMAIL_EXISTS',
  ex_time_slot_overlap: 'SLOT_OVERLAP',
  uq_appointment_active_slot: 'SLOT_TAKEN',
};
// #endregion constraints

const INTERNAL_ERROR: Problem = { status: 500, detail: 'Something went wrong, try again later' };

// #region filter
/** The only place that turns errors into responses, as Problem Details (RFC 9457). */
@Catch()
export class ProblemFilter implements ExceptionFilter {
  private readonly logger = new Logger(ProblemFilter.name);

  catch(error: unknown, host: ArgumentsHost): void {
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
      return fromCode(error.code, error.errors);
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

function fromCode(code: ErrorCode, errors?: Record<string, string>): Problem {
  return { ...ERROR_CODES[code], code, ...(errors && { errors }) };
}
// #endregion filter
