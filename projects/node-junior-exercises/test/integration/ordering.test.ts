import request from 'supertest';
import { afterEach, describe, expect, test } from 'vitest';
import { DatabaseOrderNumbers, InMemoryOrderNumbers, OrderNumbers } from '../../src/ordering/order-numbers.ts';
import { OrderController } from '../../src/ordering/order.controller.ts';
import { OrderingModule } from '../../src/ordering/ordering.module.ts';
import { ClockModule } from '../../src/common/clock.ts';
import { type Cafe, startCafe } from '../support/cafe.ts';

const inMemory = {
  imports: [ClockModule],
  controllers: [OrderController],
  providers: [{ provide: OrderNumbers, useClass: InMemoryOrderNumbers }],
};

let cafe: Cafe;

afterEach(() => cafe.app.close());

async function place(): Promise<number> {
  const http = request(cafe.app.getHttpServer() as Parameters<typeof request>[0]);
  const { body } = await http.post('/orders').expect(201);
  return (body as { number: number }).number;
}

// The same test for both, because the controller cannot tell them apart.
describe.each([
  ['in memory', inMemory],
  ['in the database', { imports: [OrderingModule] }],
])('%s', (_, metadata) => {
  test('numbers start again every day at the cafe', async () => {
    cafe = await startCafe(metadata);
    cafe.clock.set('2027-03-01T16:59:00Z'); // 23:59
    expect([await place(), await place()]).toEqual([1, 2]);
    cafe.clock.set('2027-03-01T17:00:00Z'); // 00:00 of the next day
    expect(await place()).toBe(1);
  });
});

test('parallel orders get different numbers', async () => {
  cafe = await startCafe({ imports: [OrderingModule] });
  expect(cafe.app.get(OrderNumbers)).toBeInstanceOf(DatabaseOrderNumbers);
  const numbers = await Promise.all(Array.from({ length: 10 }, place));
  expect(numbers.sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});
