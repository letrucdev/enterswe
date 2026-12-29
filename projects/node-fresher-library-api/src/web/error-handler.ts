import { STATUS_CODES } from 'node:http';
import type { ErrorRequestHandler, Request, RequestHandler, Response } from 'express';
import { QueryFailedError } from 'typeorm';
import { ZodError } from 'zod';
import { BusinessError } from '../error/business-error.ts';
import { ERROR_CODES, type ErrorCode } from '../error/error-code.ts';

// PostgreSQL error class 23: a unique, check, foreign key or NOT NULL constraint failed.
const INTEGRITY_VIOLATION = '23';

interface Problem {
  status: number;
  detail: string;
  code?: ErrorCode;
  errors?: Record<string, string>;
}

export const notFoundHandler: RequestHandler = (req, res) => {
  sendProblem(req, res, { status: 404, detail: 'This address does not exist' });
};

// Express recognises an error handler by its four parameters.
export const errorHandler: ErrorRequestHandler = (error: unknown, req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  sendProblem(req, res, toProblem(error));
};

function toProblem(error: unknown): Problem {
  if (error instanceof BusinessError) {
    return problemOf(error.code);
  }
  if (error instanceof ZodError) {
    return { ...problemOf('VALIDATION_FAILED'), errors: firstErrorPerField(error) };
  }
  if (isIntegrityViolation(error)) {
    // Last line of defence: a constraint caught what two parallel requests both passed.
    console.warn('Database constraint violated:', error.message);
    return problemOf('DATA_CONFLICT');
  }
  const status = clientErrorStatus(error);
  if (status !== undefined) {
    return { status, detail: 'Could not read the request body' };
  }
  console.error(error);
  return { status: 500, detail: 'Something went wrong, try again later' };
}

function problemOf(code: ErrorCode): Problem {
  return { ...ERROR_CODES[code], code };
}

function firstErrorPerField(error: ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    errors[issue.path.join('.') || 'body'] ??= issue.message;
  }
  return errors;
}

function isIntegrityViolation(error: unknown): error is QueryFailedError {
  if (!(error instanceof QueryFailedError)) {
    return false;
  }
  const { code } = error.driverError as { code?: string };
  return code?.startsWith(INTEGRITY_VIOLATION) ?? false;
}

/** Express reports a broken or oversized body as an error that carries a 4xx status. */
function clientErrorStatus(error: unknown): number | undefined {
  if (error instanceof Error && 'status' in error && typeof error.status === 'number') {
    return error.status >= 400 && error.status < 500 ? error.status : undefined;
  }
  return undefined;
}

function sendProblem(req: Request, res: Response, problem: Problem): void {
  res
    .status(problem.status)
    .type('application/problem+json')
    .json({ title: STATUS_CODES[problem.status], instance: req.originalUrl.split('?')[0], ...problem });
}
