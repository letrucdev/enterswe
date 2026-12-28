import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
import { TopUpController } from '../../src/top-up/top-up.controller.ts';
import { TopUpService } from '../../src/top-up/top-up.service.ts';
import { type Cafe, startCafe } from '../support/cafe.ts';

let cafe: Cafe;

beforeAll(async () => {
  cafe = await startCafe({ controllers: [TopUpController], providers: [TopUpService] });
});

afterAll(() => cafe.app.close());

beforeEach(async () => {
  await cafe.dataSource.query('TRUNCATE gift_card, top_up');
  await cafe.dataSource.query(`INSERT INTO gift_card (code, owner, balance) VALUES ('A1', 'an', 100000)`);
});

const http = () => request(cafe.app.getHttpServer() as Parameters<typeof request>[0]);
const topUp = (key: string, amount: number, code = 'A1') =>
  http().post(`/gift-cards/${code}/top-ups`).set('Idempotency-Key', key).send({ amount });
const balance = async () => {
  const [card] = await cafe.dataSource.query<{ balance: number }[]>('SELECT balance FROM gift_card');
  return card?.balance;
};

// #region repeat
test('a repeated request gets the first answer, and the money is added once', async () => {
  const key = randomUUID();
  const first = await topUp(key, 50_000).expect(200);
  await topUp(randomUUID(), 10_000).expect(200);
  const again = await topUp(key, 50_000).expect(200);

  expect(first.body).toEqual({ cardCode: 'A1', amount: 50_000, balance: 150_000 });
  expect(again.body).toEqual(first.body);
  expect(await balance()).toBe(160_000);
});

test('the same request five times at once adds the money once', async () => {
  const key = randomUUID();
  const responses = await Promise.all(Array.from({ length: 5 }, () => topUp(key, 50_000)));
  expect(responses.map(({ status }) => status)).toEqual([200, 200, 200, 200, 200]);
  expect(await balance()).toBe(150_000);
});
// #endregion repeat

test('a key cannot be used for something else', async () => {
  const key = randomUUID();
  await topUp(key, 50_000).expect(200);
  await topUp(key, 70_000).expect(422);
  expect(await balance()).toBe(150_000);
});

test('refuses a missing key, a bad amount and an unknown card', async () => {
  await http().post('/gift-cards/A1/top-ups').send({ amount: 1 }).expect(400);
  await topUp(randomUUID(), -1).expect(400);
  await topUp(randomUUID(), 1, 'X9').expect(404);
});
