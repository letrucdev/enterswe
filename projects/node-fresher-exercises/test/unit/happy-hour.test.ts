import { expect, test } from 'vitest';
import { priceAt } from '../../src/testing/happy-hour.ts';

test.each([
  ['13:59:59', 50_000],
  ['14:00:00', 40_000],
  ['15:59:59', 40_000],
  ['16:00:00', 50_000],
  ['03:00:00', 50_000],
])('at %s in Vietnam a 50.000 drink costs %i', (time, expected) => {
  expect(priceAt(50_000, new Date(`2026-03-01T${time}+07:00`))).toBe(expected);
});

test('rounds to a whole dong', () => {
  expect(priceAt(33_333, new Date('2026-03-01T14:00:00+07:00'))).toBe(26_666);
});
