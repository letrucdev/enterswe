import { describe, expect, it } from 'vitest';
import { summarizeOrders } from '../../src/solutions/03-objects-and-arrays/summarize-orders.js';

const orders = [
  { customer: 'Đức', items: [{ drink: 'Đen đá', price: 25000, quantity: 1 }] },
  { customer: 'An', items: [{ drink: 'Trà đào', price: 35000, quantity: 3 }] },
  { customer: 'Đức', items: [{ drink: 'Đen đá', price: 25000, quantity: 1 }] },
];

describe('summarizeOrders', () => {
  it('adds up the money and the cups of each drink', () => {
    const { total, cups, bestSeller } = summarizeOrders(orders);
    expect(total).toBe(155000);
    expect(cups).toEqual(new Map([['Đen đá', 2], ['Trà đào', 3]]));
    expect(bestSeller).toBe('Trà đào');
  });

  it('lists each customer once, in Vietnamese order', () => {
    expect(summarizeOrders(orders).customers).toEqual(['An', 'Đức']);
  });

  it('works without orders', () => {
    expect(summarizeOrders([])).toEqual({ total: 0, cups: new Map(), customers: [], bestSeller: null });
  });

  it('leaves the input as it was', () => {
    const before = structuredClone(orders);
    summarizeOrders(orders);
    expect(orders).toEqual(before);
  });
});
