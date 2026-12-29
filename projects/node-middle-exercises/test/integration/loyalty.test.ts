import { afterAll, beforeAll, expect, test } from 'vitest';
import { LoyaltyModule } from '../../src/loyalty/index.ts';
import { OrderingService, PaidOrderListeners } from '../../src/ordering/index.ts';
import { type Cafe, placeOrder, startCafe } from '../support/cafe.ts';

let cafe: Cafe;
beforeAll(async () => {
  cafe = await startCafe({ imports: [LoyaltyModule] });
});
afterAll(() => cafe?.app.close());

const pay = (id: number) => cafe.app.get(OrderingService).pay(id);
const cardOf = async (customerId: string) => {
  const [card] = await cafe.dataSource.query<{ stamps: number; free_drinks: number }[]>(
    'SELECT stamps, free_drinks FROM stamp_card WHERE customer_id = $1',
    [customerId],
  );
  return card;
};

test('twelve orders paid at once give one free drink and two stamps', async () => {
  const orders = await Promise.all(Array.from({ length: 12 }, () => placeOrder(cafe.dataSource, 'lan')));
  await Promise.all(orders.map(pay));
  await expect(cardOf('lan')).resolves.toEqual({ stamps: 2, free_drinks: 1 });
});

test('an order gives its stamp once', async () => {
  const order = await placeOrder(cafe.dataSource, 'minh');
  await pay(order);
  await expect(pay(order)).rejects.toThrow('no longer waiting');
  await expect(cardOf('minh')).resolves.toMatchObject({ stamps: 1 });
});

test('when a listener fails, neither payment nor stamp is saved', async () => {
  cafe.app.get(PaidOrderListeners).register({ orderPaid: () => Promise.reject(new Error('broken')) });
  const order = await placeOrder(cafe.dataSource, 'hoa');
  await expect(pay(order)).rejects.toThrow('broken');
  await expect(cardOf('hoa')).resolves.toBeUndefined();
  await expect(cafe.dataSource.query('SELECT status FROM cafe_order WHERE id = $1', [order])).resolves.toEqual([
    { status: 'PLACED' },
  ]);
});
