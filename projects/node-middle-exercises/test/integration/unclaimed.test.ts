import { afterAll, beforeAll, expect, test, vi } from 'vitest';
import { UnclaimedModule } from '../../src/unclaimed/unclaimed.module.ts';
import { UnclaimedOrders } from '../../src/unclaimed/unclaimed-orders.ts';
import { type Cafe, placeOrder, startCafe } from '../support/cafe.ts';

let cafe: Cafe;
let unclaimed: UnclaimedOrders;
beforeAll(async () => {
  cafe = await startCafe({ imports: [UnclaimedModule] });
  unclaimed = cafe.app.get(UnclaimedOrders);
});
afterAll(() => cafe?.app.close());

const inMs = (ms: number) => new Date(Date.now() + ms);
const statusOf = async (id: number) => {
  const [order] = await cafe.dataSource.query<{ status: string }[]>('SELECT status FROM cafe_order WHERE id = $1', [id]);
  return order!.status;
};

test('an order nobody picks up is given up', async () => {
  const id = await placeOrder(cafe.dataSource);
  await unclaimed.ready(id, inMs(500));
  await expect.poll(() => statusOf(id), { timeout: 5_000 }).toBe('ABANDONED');
});

test('a longer hold moves the end', async () => {
  const id = await placeOrder(cafe.dataSource);
  await unclaimed.ready(id, inMs(500));
  const later = inMs(2_500);
  await unclaimed.holdLonger(id, later);
  await expect.poll(() => statusOf(id), { timeout: 10_000, interval: 50 }).toBe('ABANDONED');
  expect(Date.now()).toBeGreaterThanOrEqual(later.getTime());
});

test('an order that was picked up stays picked up', async () => {
  const id = await placeOrder(cafe.dataSource);
  await unclaimed.ready(id, inMs(-1_000));
  await cafe.dataSource.query(`UPDATE cafe_order SET status = 'PICKED_UP' WHERE id = $1`, [id]);
  await expect(unclaimed.giveUp(id)).resolves.toBeUndefined();
  await expect(statusOf(id)).resolves.toBe('PICKED_UP');
});

test('an error of the database does not lose the order', async () => {
  const id = await placeOrder(cafe.dataSource);
  const original = unclaimed.giveUp.bind(unclaimed);
  let calls = 0;
  const giveUp = vi.spyOn(unclaimed, 'giveUp').mockImplementation((orderId) => {
    const isFirst = orderId === id && ++calls === 1;
    return isFirst ? Promise.reject(new Error('database away')) : original(orderId);
  });
  await unclaimed.ready(id, inMs(200));
  await expect.poll(() => statusOf(id), { timeout: 5_000 }).toBe('ABANDONED');
  expect(calls).toBe(2);
  giveUp.mockRestore();
});
