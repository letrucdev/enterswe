import { readFile } from 'node:fs/promises';
import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
import { compareClocks } from '../../src/examples/isolation/clocks.ts';
import { readTwice } from '../../src/examples/isolation/read-twice.ts';
import { takeBeans } from '../../src/examples/isolation/take-beans.ts';
import { lockAndRead, lockThenRead, takeTicket } from '../../src/examples/isolation/tickets.ts';
import { type Cafe, startCafe } from '../support/cafe.ts';

let cafe: Cafe;
beforeAll(async () => {
  cafe = await startCafe({});
  await cafe.dataSource.query(await readFile('src/examples/isolation/schema.sql', 'utf8'));
});
afterAll(() => cafe?.app.close());

beforeEach(() => cafe.dataSource.query(`TRUNCATE bean_stock; INSERT INTO bean_stock VALUES ('Robusta', 1000)`));

test('READ COMMITTED sees the change of others, REPEATABLE READ does not', async () => {
  const committed = await readTwice(cafe.dataSource, 'READ COMMITTED');
  await cafe.dataSource.query('UPDATE bean_stock SET grams = 1000');
  const repeatable = await readTwice(cafe.dataSource, 'REPEATABLE READ');
  console.log('READ COMMITTED: ', committed);
  console.log('REPEATABLE READ:', repeatable);
  expect(committed).toEqual([1000, 600]);
  expect(repeatable).toEqual([1000, 1000]);
});

test('two people take beans at once: REPEATABLE READ allows both, SERIALIZABLE one', async () => {
  for (const [level, left] of [
    ['REPEATABLE READ', 400],
    ['SERIALIZABLE', 1200],
  ] as const) {
    await cafe.dataSource.query(`TRUNCATE bean_stock; INSERT INTO bean_stock VALUES ('Robusta', 1000), ('Arabica', 1000)`);
    const results = await Promise.allSettled([
      takeBeans(cafe.dataSource, level, 'Robusta'),
      takeBeans(cafe.dataSource, level, 'Arabica'),
    ]);
    const [stock] = await cafe.dataSource.query<{ total: number }[]>('SELECT sum(grams)::int AS total FROM bean_stock');
    const errors = results.flatMap((result) => (result.status === 'rejected' ? [String(result.reason)] : []));
    console.log(`${level}: còn ${stock!.total} g, ${errors.length} người bị lỗi`, ...errors);
    expect(stock!.total).toBe(left);
    expect(errors).toHaveLength(level === 'SERIALIZABLE' ? 1 : 0);
  }
});

test('one statement gives the same ticket twice, two statements do not', async () => {
  const twoGuests = (readLast: typeof lockThenRead) =>
    Promise.all([takeTicket(cafe.dataSource, readLast), takeTicket(cafe.dataSource, readLast)]);
  const same = await twoGuests(lockAndRead);
  await cafe.dataSource.query('DELETE FROM ticket WHERE number > 7');
  const different = (await twoGuests(lockThenRead)).sort();
  console.log('lockAndRead: ', same);
  console.log('lockThenRead:', different);
  expect(same).toEqual([8, 8]);
  expect(different).toEqual([8, 9]);
});

test('now() stands still inside a transaction', async () => {
  const moved = await compareClocks(cafe.dataSource);
  console.log(moved);
  expect(moved).toEqual({ now: 0, clock_timestamp: 1 });
});
