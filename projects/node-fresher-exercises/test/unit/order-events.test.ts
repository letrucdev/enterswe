import { expect, test } from 'vitest';
import { revenue } from '../../src/typescript/order-events.ts';

test('counts placed orders, minus refunds and cancelled orders', () => {
  expect(
    revenue([
      { type: 'placed', orderId: 1, total: 90_000 },
      { type: 'placed', orderId: 2, total: 45_000 },
      { type: 'refunded', orderId: 1, amount: 30_000 },
      { type: 'cancelled', orderId: 2 },
    ]),
  ).toBe(60_000);
});

test('no events means no revenue', () => {
  expect(revenue([])).toBe(0);
});
