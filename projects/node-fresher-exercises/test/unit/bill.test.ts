import { expect, test } from 'vitest';
import { deliveryFee, isExpired } from '../../src/testing/tour/bill.ts';

// #region fee
test.each([
  [99_999, 15_000],
  [100_000, 0],
])('an order of %i pays %i for delivery', (total, fee) => {
  expect(deliveryFee(total)).toBe(fee);
});

test('a negative total is refused', () => {
  expect(() => deliveryFee(-1)).toThrow(RangeError);
});
// #endregion fee

// #region time
const expiresAt = new Date('2026-03-01T10:00:00Z');

test('a cake expires right after its time, not at it', () => {
  expect(isExpired(expiresAt, expiresAt)).toBe(false);
  expect(isExpired(expiresAt, new Date('2026-03-01T10:00:00.001Z'))).toBe(true);
});
// #endregion time
