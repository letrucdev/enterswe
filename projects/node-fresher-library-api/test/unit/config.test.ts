import { expect, test } from 'vitest';
import { readConfig } from '../../src/config.ts';

test('uses the documented defaults', () => {
  expect(readConfig({})).toMatchObject({ port: 8080, loanPolicy: { maxOpenLoans: 3, periodDays: 14 } });
});

test('refuses to start with a wrong value', () => {
  expect(() => readConfig({ LOAN_MAX_OPEN: 'many' })).toThrow('LOAN_MAX_OPEN');
});
