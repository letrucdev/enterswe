import { setTimeout as sleep } from 'node:timers/promises';
import { describe, expect, it, vi } from 'vitest';
import { placeOrder } from '../../src/solutions/05-async/place-order.js';

const PRICES = new Map([['Iced black coffee', 25000], ['Peach tea', 35000]]);

async function findDrink(name) {
  await sleep(10);
  if (!PRICES.has(name)) throw new Error(`${name} not found`);
  return { name, price: PRICES.get(name) };
}

describe('placeOrder', () => {
  it('saves the drinks and their total', async () => {
    const saveOrder = vi.fn(async () => 7);
    expect(await placeOrder(['Iced black coffee', 'Peach tea'], findDrink, saveOrder)).toEqual({ ok: true, orderId: 7, total: 60000 });
    expect(saveOrder).toHaveBeenCalledWith({ items: [{ name: 'Iced black coffee', price: 25000 }, { name: 'Peach tea', price: 35000 }], total: 60000 });
  });

  it('looks up all drinks at the same time', async () => {
    let running = 0;
    let most = 0;
    const counting = async (name) => {
      most = Math.max(most, ++running);
      const drink = await findDrink(name);
      running -= 1;
      return drink;
    };
    await placeOrder(['Iced black coffee', 'Peach tea'], counting, async () => 1);
    expect(most).toBe(2);
  });

  it('saves nothing when a drink does not exist', async () => {
    const saveOrder = vi.fn(async () => 1);
    expect(await placeOrder(['Iced black coffee', 'Lychee tea'], findDrink, saveOrder)).toEqual({ ok: false, message: 'Lychee tea not found' });
    expect(saveOrder).not.toHaveBeenCalled();
  });

  it('reports an error of saveOrder', async () => {
    const saveOrder = async () => {
      await sleep(10);
      throw new Error('Connection lost');
    };
    expect(await placeOrder(['Iced black coffee'], findDrink, saveOrder)).toEqual({ ok: false, message: 'Connection lost' });
  });
});
