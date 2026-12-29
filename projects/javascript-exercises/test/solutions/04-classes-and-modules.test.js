import { describe, expect, it } from 'vitest';
import { MemberOrder } from '../../src/solutions/04-classes-and-modules/member-order.js';
import { Order } from '../../src/solutions/04-classes-and-modules/order.js';

describe('Order', () => {
  it('adds up its items', () => {
    const order = new Order();
    order.add('Iced black coffee', 25000, 2);
    order.add('Peach tea', 35000);
    expect(order.total).toBe(85000);
  });

  it('refuses a quantity that is not a positive whole number', () => {
    for (const quantity of [0, -1, 1.5]) {
      expect(() => new Order().add('Iced black coffee', 25000, quantity)).toThrow('Quantity must be a positive whole number');
    }
  });

  it('cannot be changed through the items it returns', () => {
    const order = new Order();
    order.add('Iced black coffee', 25000);
    order.items[0].price = 0;
    order.items.push({ name: 'Peach tea', price: 35000, quantity: 1 });
    expect(order.total).toBe(25000);
    expect(order.items).toEqual([{ name: 'Iced black coffee', price: 25000, quantity: 1 }]);
  });
});

describe('MemberOrder', () => {
  it('is an Order with a discount in percent', () => {
    const order = new MemberOrder(10);
    order.add('Peach tea', 35000, 2);
    expect(order).toBeInstanceOf(Order);
    expect(order.total).toBe(63000);
  });
});
