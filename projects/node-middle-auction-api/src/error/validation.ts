import { StandardSchemaValidationPipe, type StandardSchemaValidationPipeOptions } from '@nestjs/common';
import { BusinessError } from './business-error.ts';

type Issues = Parameters<NonNullable<StandardSchemaValidationPipeOptions['exceptionFactory']>>[0];

/** Keeps the first message of each field. A parameter checked on its own, such as an id in the path, has no field. */
function toValidationError(issues: Issues): BusinessError {
  const errors: Record<string, string> = {};
  for (const { path = [], message } of issues) {
    const field = path.map((segment) => String(typeof segment === 'object' ? segment.key : segment)).join('.');
    if (field !== '') {
      errors[field] ??= message;
    }
  }
  return new BusinessError('VALIDATION_FAILED', { errors });
}

export const validationPipe = new StandardSchemaValidationPipe({ exceptionFactory: toValidationError });
