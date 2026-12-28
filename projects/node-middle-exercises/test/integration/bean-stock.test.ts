import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
import { BeanStockConsumer, DeadLetters } from '../../src/beans/bean-stock.consumer.ts';
import { type Cafe, startCafe } from '../support/cafe.ts';

let cafe: Cafe;
let consumer: BeanStockConsumer;
const dead: string[] = [];
beforeAll(async () => {
  const keep = (_message: unknown, reason: string) => Promise.resolve(void dead.push(reason));
  cafe = await startCafe({ controllers: [BeanStockConsumer], providers: [{ provide: DeadLetters, useValue: { keep } }] });
  consumer = cafe.app.get(BeanStockConsumer);
});
afterAll(() => cafe?.app.close());

beforeEach(async () => {
  dead.length = 0;
  await cafe.dataSource.query(`TRUNCATE bean_stock, received_delivery; INSERT INTO bean_stock VALUES ('Robusta', 1000)`);
});

const stock = async () => (await cafe.dataSource.query<{ grams: number }[]>('SELECT grams FROM bean_stock'))[0]?.grams;

test('the same message twice, even at once, counts one time', async () => {
  const message = { messageId: randomUUID(), bean: 'Robusta', grams: 500 };
  await Promise.all([consumer.receive(message), consumer.receive(message)]);
  await consumer.receive(message);
  await expect(stock()).resolves.toBe(1500);
});

test.each([
  ['a message without an amount', { messageId: randomUUID(), bean: 'Robusta' }, 'ZodError'],
  ['a bean the bar does not use', { messageId: randomUUID(), bean: 'Liberica', grams: 5 }, 'UnknownBeanError'],
])('%s is put aside', async (_name, message, reason) => {
  await consumer.receive(message);
  expect(dead).toEqual([reason]);
});

test('an outage of the database is not put aside: the message comes again', async () => {
  await cafe.dataSource.query('ALTER TABLE bean_stock RENAME TO away');
  const message = { messageId: randomUUID(), bean: 'Robusta', grams: 500 };
  await expect(consumer.receive(message)).rejects.toThrow('bean_stock');
  await cafe.dataSource.query('ALTER TABLE away RENAME TO bean_stock');
  expect(dead).toEqual([]);
  await consumer.receive(message);
  await expect(stock()).resolves.toBe(1500);
});
