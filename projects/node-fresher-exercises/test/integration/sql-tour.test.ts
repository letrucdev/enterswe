import { afterEach, expect, test, vi } from 'vitest';

afterEach(() => {
  vi.restoreAllMocks();
});

/** Every file of the tour is a script: importing it runs it. */
async function output(script: () => Promise<unknown>): Promise<unknown[]> {
  const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
  await script();
  return log.mock.calls.map(([line]) => line as unknown);
}

test('constraints refuse wrong rows', async () => {
  expect(await output(() => import('../../src/sql/tour/constraints.ts'))).toEqual([
    expect.stringContaining('unique constraint "drink_name_key"'),
    expect.stringContaining('check constraint "drink_price_check"'),
    expect.stringContaining('foreign key constraint "sale_drink_id_fkey"'),
  ]);
});

test('a bigint comes back as text', async () => {
  expect(await output(() => import('../../src/sql/tour/pool.ts'))).toEqual([[{ id: '1', name: 'Đen đá', price: 25_000 }]]);
});

test('a condition in ON keeps the drink without sales, WHERE drops it', async () => {
  expect(await output(() => import('../../src/sql/tour/join.ts'))).toEqual([
    [{ name: 'Đen đá', quantity: 2 }, { name: 'Bạc xỉu', quantity: null }],
    [{ name: 'Đen đá', quantity: 2 }],
    [{ name: 'Đen đá', cups: 3 }, { name: 'Bạc xỉu', cups: 0 }],
  ]);
});

test('a migration runs only once', async () => {
  expect(await output(() => import('../../src/sql/tour/migration.ts'))).toEqual([1, 0]);
});
