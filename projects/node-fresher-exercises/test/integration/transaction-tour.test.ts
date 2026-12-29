import { afterEach, expect, test, vi } from 'vitest';
import { LoyaltyAccount } from '../../src/transaction/loyalty-account.ts';
import { addBonus } from '../../src/transaction/tour/bonus.ts';
import { openDatabase } from './database.ts';

afterEach(() => {
  vi.restoreAllMocks();
});

/** Every file of the tour is a script: importing it runs it. */
async function output(script: () => Promise<unknown>): Promise<unknown[][]> {
  const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
  await script();
  return log.mock.calls;
}

test('only the transaction sees its change, and ROLLBACK removes it', async () => {
  expect(await output(() => import('../../src/transaction/tour/rollback.ts'))).toEqual([
    [[{ cups: 0 }]],
    [[{ cups: 1 }]],
    [[{ cups: 1 }]],
  ]);
});

test('the second reader waits for the lock and then reads the new number', async () => {
  expect(await output(() => import('../../src/transaction/tour/last-cup.ts'))).toEqual([
    ['A reads', { cups: 1 }],
    ['A sells the cup'],
    ['B reads', { cups: 0 }],
  ]);
});

test('locking in opposite orders ends in a deadlock', async () => {
  expect(await output(() => import('../../src/transaction/tour/deadlock.ts'))).toEqual([['deadlock detected']]);
});

test('the bonus is added to every chosen account', async () => {
  const dataSource = await openDatabase();
  const accounts = dataSource.getRepository(LoyaltyAccount);
  await accounts.save([{ points: 100 }, { points: 10 }]);

  await addBonus(dataSource, [2, 1]);

  expect((await accounts.find({ order: { id: 'ASC' } })).map(({ points }) => points)).toEqual([110, 20]);
  await dataSource.destroy();
});
