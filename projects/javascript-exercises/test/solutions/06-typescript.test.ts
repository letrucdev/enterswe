import { describe, expect, it } from 'vitest';
import { checkout, sumOf, type Item, type Payment } from '../../src/solutions/06-typescript/checkout.ts';

const items: Item[] = [{ name: 'Iced black coffee', price: 25000, quantity: 2 }, { name: 'Peach tea', price: 35000 }];

describe('checkout', () => {
  it('gives change for cash', () => {
    expect(checkout(items, { method: 'cash', received: 100000 })).toEqual({ total: 85000, change: 15000, note: 'Cash' });
  });

  it('returns null when the cash is not enough', () => {
    expect(checkout(items, { method: 'cash', received: 80000 })).toBeNull();
  });

  it('notes the reference of a transfer', () => {
    expect(checkout(items, { method: 'transfer', reference: 'FT123' })).toEqual({ total: 85000, change: 0, note: 'Transfer FT123' });
  });

  it('sums any kind of list', () => {
    expect(sumOf(['Tea', 'go'], (word) => word.length)).toBe(5);
  });

  it('has types that refuse wrong data', () => {
    // `npm run typecheck` fails when one of these lines is accepted.
    // @ts-expect-error A transfer has no `received`.
    const mixed: Payment = { method: 'transfer', received: 1000 };
    // @ts-expect-error A price is a number.
    const text: Item = { name: 'Iced black coffee', price: '25000' };
    expect([mixed, text]).toHaveLength(2);
  });
});
