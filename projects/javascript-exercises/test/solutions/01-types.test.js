import { describe, expect, it } from 'vitest';
import { orderLine } from '../../src/solutions/01-types/order-line.js';

describe('orderLine', () => {
  it('writes the name, the cups and the amount', () => {
    expect(orderLine({ drink: 'Peach tea', price: 35000, quantity: 2, customer: { name: 'An' } })).toBe('An: 2 x Peach tea = 70,000 VND');
  });

  it('reads a price that was typed as text', () => {
    expect(orderLine({ drink: 'Iced black coffee', price: '25000' })).toBe('Walk-in customer: 1 x Iced black coffee = 25,000 VND');
  });

  it('keeps a quantity of 0', () => {
    expect(orderLine({ drink: 'Iced black coffee', price: 25000, quantity: 0 })).toBe('Walk-in customer: 0 x Iced black coffee = 0 VND');
  });

  it('calls a customer without a name "Walk-in customer"', () => {
    for (const customer of [null, {}, { name: '' }]) {
      expect(orderLine({ drink: 'Iced black coffee', price: 25000, customer })).toBe('Walk-in customer: 1 x Iced black coffee = 25,000 VND');
    }
  });

  it('returns null for a price that is not a whole amount of VND', () => {
    for (const price of ['abc', '', '   ', null, undefined, -1, 25000.5]) {
      expect(orderLine({ drink: 'Iced black coffee', price })).toBeNull();
    }
  });
});
