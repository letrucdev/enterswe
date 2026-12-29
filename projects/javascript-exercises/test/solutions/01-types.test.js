import { describe, expect, it } from 'vitest';
import { orderLine } from '../../src/solutions/01-types/order-line.js';

describe('orderLine', () => {
  it('writes the name, the cups and the amount', () => {
    expect(orderLine({ drink: 'Trà đào', price: 35000, quantity: 2, customer: { name: 'An' } })).toBe('An: 2 x Trà đào = 70.000đ');
  });

  it('reads a price that was typed as text', () => {
    expect(orderLine({ drink: 'Đen đá', price: '25000' })).toBe('Khách lẻ: 1 x Đen đá = 25.000đ');
  });

  it('keeps a quantity of 0', () => {
    expect(orderLine({ drink: 'Đen đá', price: 25000, quantity: 0 })).toBe('Khách lẻ: 0 x Đen đá = 0đ');
  });

  it('calls a customer without a name "Khách lẻ"', () => {
    for (const customer of [null, {}, { name: '' }]) {
      expect(orderLine({ drink: 'Đen đá', price: 25000, customer })).toBe('Khách lẻ: 1 x Đen đá = 25.000đ');
    }
  });

  it('returns null for a price that is not a whole amount of đồng', () => {
    for (const price of ['abc', '', '   ', null, undefined, -1, 25000.5]) {
      expect(orderLine({ drink: 'Đen đá', price })).toBeNull();
    }
  });
});
