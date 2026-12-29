import { expect, test } from 'vitest';
import { Env } from '../../src/config/env.ts';

const minimal = { CLINIC_JWT_SECRET: 'x'.repeat(32) };
const failingFields = (env: Record<string, string>) => Env.safeParse(env).error?.issues.map(({ path }) => path[0]);

test('has a default for everything but the secret', () => {
  expect(Env.parse(minimal)).toMatchObject({ PORT: 8080, LOG_LEVEL: 'info' });
  expect(failingFields({})).toEqual(['CLINIC_JWT_SECRET']);
  expect(failingFields({ CLINIC_JWT_SECRET: 'too-short' })).toEqual(['CLINIC_JWT_SECRET']);
});

test('an empty variable counts as missing', () => {
  expect(Env.parse({ ...minimal, CLINIC_REMINDER_GATEWAY_URL: '' }).CLINIC_REMINDER_GATEWAY_URL).toBeUndefined();
});

test('the first receptionist needs both an email and a valid password', () => {
  const email = { ...minimal, CLINIC_FIRST_RECEPTIONIST_EMAIL: 'FrontDesk@example.com' };
  expect(failingFields(email)).toEqual(['CLINIC_FIRST_RECEPTIONIST_PASSWORD']);
  expect(failingFields({ ...email, CLINIC_FIRST_RECEPTIONIST_PASSWORD: 'short' })).toEqual([
    'CLINIC_FIRST_RECEPTIONIST_PASSWORD',
  ]);
  expect(Env.parse({ ...email, CLINIC_FIRST_RECEPTIONIST_PASSWORD: 'long-enough-password' })).toMatchObject({
    CLINIC_FIRST_RECEPTIONIST_EMAIL: 'frontdesk@example.com',
  });
});
