import { setTimeout as sleep } from 'node:timers/promises';
import { describe, expect, it, vi } from 'vitest';
import { placeOrder } from '../../src/solutions/05-async/place-order.js';

const PRICES = new Map([['Đen đá', 25000], ['Trà đào', 35000]]);

async function findDrink(name) {
  await sleep(10);
  if (!PRICES.has(name)) throw new Error(`Không có món ${name}`);
  return { name, price: PRICES.get(name) };
}

describe('placeOrder', () => {
  it('saves the drinks and their total', async () => {
    const saveOrder = vi.fn(async () => 7);
    expect(await placeOrder(['Đen đá', 'Trà đào'], findDrink, saveOrder)).toEqual({ ok: true, orderId: 7, total: 60000 });
    expect(saveOrder).toHaveBeenCalledWith({ items: [{ name: 'Đen đá', price: 25000 }, { name: 'Trà đào', price: 35000 }], total: 60000 });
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
    await placeOrder(['Đen đá', 'Trà đào'], counting, async () => 1);
    expect(most).toBe(2);
  });

  it('saves nothing when a drink does not exist', async () => {
    const saveOrder = vi.fn(async () => 1);
    expect(await placeOrder(['Đen đá', 'Trà vải'], findDrink, saveOrder)).toEqual({ ok: false, message: 'Không có món Trà vải' });
    expect(saveOrder).not.toHaveBeenCalled();
  });

  it('reports an error of saveOrder', async () => {
    const saveOrder = async () => {
      await sleep(10);
      throw new Error('Mất kết nối');
    };
    expect(await placeOrder(['Đen đá'], findDrink, saveOrder)).toEqual({ ok: false, message: 'Mất kết nối' });
  });
});
