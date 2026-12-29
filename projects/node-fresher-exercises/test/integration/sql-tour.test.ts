import { readFile } from 'node:fs/promises';
import { Client, type QueryResult } from 'pg';
import { afterEach, expect, test, vi } from 'vitest';
import { url } from '../../src/sql/tour/url.ts';

afterEach(() => {
  vi.restoreAllMocks();
});

/** Every file of the tour is a script: importing it runs it. */
async function output(script: () => Promise<unknown>): Promise<unknown[]> {
  const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
  await script();
  return log.mock.calls.map(([line]) => line as unknown);
}

test('the basic statements of lesson 6', async () => {
  const db = new Client(url);
  await db.connect();
  const results = (await db.query(await readFile('src/sql/tour/basics.sql', 'utf8'))) as unknown as QueryResult[];
  await db.end();

  expect(results.filter(({ command }) => command === 'SELECT').map(({ rows }) => rows as unknown)).toEqual([
    [{ name: 'Iced black coffee', price: 25_000 }, { name: 'White coffee', price: 35_000 }],
    [{ name: 'Iced black coffee', price: 30_000 }],
    [{ name: 'Iced black coffee', category: 'Coffee' }, { name: 'White coffee', category: 'Coffee' }, { name: 'Peach tea', category: 'Tea' }],
  ]);
});

test('constraints refuse wrong rows', async () => {
  expect(await output(() => import('../../src/sql/tour/constraints.ts'))).toEqual([
    expect.stringContaining('unique constraint "drink_name_key"'),
    expect.stringContaining('check constraint "drink_price_check"'),
    expect.stringContaining('foreign key constraint "sale_drink_id_fkey"'),
  ]);
});

test('a bigint comes back as text', async () => {
  expect(await output(() => import('../../src/sql/tour/pool.ts'))).toEqual([[{ id: '1', name: 'Iced black coffee', price: 25_000 }]]);
});

test('a condition in ON keeps the drink without sales, WHERE drops it', async () => {
  expect(await output(() => import('../../src/sql/tour/join.ts'))).toEqual([
    [{ name: 'Iced black coffee', quantity: 2 }, { name: 'White coffee', quantity: null }],
    [{ name: 'Iced black coffee', quantity: 2 }],
    [{ name: 'Iced black coffee', cups: 3 }, { name: 'White coffee', cups: 0 }],
  ]);
});

test('a migration runs only once', async () => {
  expect(await output(() => import('../../src/sql/tour/migration.ts'))).toEqual([1, 0]);
});
