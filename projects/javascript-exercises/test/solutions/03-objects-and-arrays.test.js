import { describe, expect, it } from 'vitest';
import { summarizeOrders } from '../../src/solutions/03-objects-and-arrays/summarize-orders.js';

const orders = [
  { customer: 'Zoe', items: [{ drink: 'Iced black coffee', price: 25000, quantity: 1 }] },
  { customer: 'Émile', items: [{ drink: 'Peach tea', price: 35000, quantity: 3 }] },
  { customer: 'Zoe', items: [{ drink: 'Iced black coffee', price: 25000, quantity: 1 }] },
];

describe('summarizeOrders', () => {
  it('adds up the money and the cups of each drink', () => {
    const { total, cups, bestSeller } = summarizeOrders(orders);
    expect(total).toBe(155000);
    expect(cups).toEqual(new Map([['Iced black coffee', 2], ['Peach tea', 3]]));
    expect(bestSeller).toBe('Peach tea');
  });

  it('lists each customer once, in alphabetical order, accented letters in place', () => {
    expect(summarizeOrders(orders).customers).toEqual(['Émile', 'Zoe']);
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
