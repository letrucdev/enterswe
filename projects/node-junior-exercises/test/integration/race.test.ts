import { readFile } from 'node:fs/promises';
import { TypeOrmModule } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
import { saveTwice, sellOne, sellTwiceByReading, setCups } from '../../src/race/sell.ts';
import { Stock } from '../../src/race/stock.entity.ts';
import { type Cafe, startCafe } from '../support/cafe.ts';

let cafe: Cafe;
let stocks: Repository<Stock>;

beforeAll(async () => {
  cafe = await startCafe({ imports: [TypeOrmModule.forFeature([Stock])] });
  stocks = cafe.dataSource.getRepository(Stock);
  await cafe.dataSource.query('CREATE TABLE stock (id INTEGER PRIMARY KEY, cups INTEGER NOT NULL, version INTEGER NOT NULL DEFAULT 1)');
  await cafe.dataSource.query(await readFile('src/race/one-open-order.sql', 'utf8'));
});

beforeEach(async () => {
  await cafe.dataSource.query('TRUNCATE stock');
  await cafe.dataSource.query('INSERT INTO stock (id, cups) VALUES (1, 10)');
});

afterAll(() => cafe.app.close());

const current = () => stocks.findOneByOrFail({ id: 1 });

test('two sales that read first lose one of them', async () => {
  await sellTwiceByReading(stocks, 1);
  console.log((await current()).cups);
  expect((await current()).cups).toBe(9);
});

test('subtracting in the database counts both, and stops at zero', async () => {
  await Promise.all([sellOne(stocks, 1), sellOne(stocks, 1)]);
  expect((await current()).cups).toBe(8);
  await cafe.dataSource.query('UPDATE stock SET cups = 1');
  const sold = await Promise.all([sellOne(stocks, 1), sellOne(stocks, 1)]);
  console.log(sold.sort(), (await current()).cups);
  expect(sold.sort()).toEqual([false, true]);
});

test('a write with an old version changes nothing', async () => {
  const { version } = await current();
  const first = await setCups(stocks, 1, 3, version);
  const second = await setCups(stocks, 1, 7, version);
  console.log(first, second, await current());
  expect([first, second]).toEqual([true, false]);
  expect(await current()).toMatchObject({ cups: 3, version: version + 1 });
});

test('save() does not compare the version', async () => {
  await saveTwice(stocks, 1);
  console.log(await current());
  expect(await current()).toMatchObject({ cups: 7, version: 1 });
});

test('a second open order for a table is refused by the index', async () => {
  const insert = () => cafe.dataSource.query('INSERT INTO table_order (table_number) VALUES (4)');
  await insert();
  const error = await insert().catch((reason: Error) => reason.message);
  console.log(error);
  expect(error).toContain('uq_open_order');
  await cafe.dataSource.query(`UPDATE table_order SET status = 'PAID'`);
  await insert();
});
