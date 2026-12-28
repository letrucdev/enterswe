import { QueryFailedError } from 'typeorm';
import { expect, test } from 'vitest';
import { safeError } from '../../src/config/logging.ts';

test('a logged database error holds neither the row nor the parameters', () => {
  const cause = Object.assign(new Error('duplicate key value violates unique constraint "uq_account_email"'), {
    detail: 'Key (email)=(an@example.com) already exists.',
  });
  const logged = JSON.stringify(safeError(new QueryFailedError('INSERT ...', ['an@example.com'], cause)));
  expect(logged).toContain('uq_account_email');
  expect(logged).not.toContain('an@example.com');
});
