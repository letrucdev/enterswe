import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
import type { DataSource } from 'typeorm';
import { LoyaltyAccount, NotEnoughPointsError } from '../../src/transaction/loyalty-account.ts';
import { depositThenFail, transfer } from '../../src/transaction/loyalty-service.ts';
import { openDatabase } from './database.ts';

let dataSource: DataSource;

beforeAll(async () => {
  dataSource = await openDatabase();
});

afterAll(() => dataSource.destroy());

beforeEach(async () => {
  await dataSource.query('TRUNCATE loyalty_account RESTART IDENTITY');
  await dataSource.getRepository(LoyaltyAccount).save([{ points: 100 }, { points: 10 }]);
});

const points = async () =>
  (await dataSource.getRepository(LoyaltyAccount).find({ order: { id: 'ASC' } })).map((account) => account.points);

test('moves the points', async () => {
  await transfer(dataSource, 1, 2, 30);
  expect(await points()).toEqual([70, 40]);
});

test('changes no account when the points are not enough', async () => {
  // The deposit was already written when the withdrawal fails.
  await expect(transfer(dataSource, 2, 1, 50)).rejects.toThrow(NotEnoughPointsError);
  expect(await points()).toEqual([100, 10]);
});

// #region rollback
test('work done outside the given manager is not rolled back', async () => {
  await expect(depositThenFail(dataSource, 2)).rejects.toThrow('Something failed later');
  expect(await points()).toEqual([100, 60]);
});
// #endregion rollback

test('refuses wrong amounts, the same account and unknown accounts', async () => {
  await expect(transfer(dataSource, 1, 2, 0)).rejects.toThrow(RangeError);
  await expect(transfer(dataSource, 1, 2, 1.5)).rejects.toThrow(RangeError);
  await expect(transfer(dataSource, 1, 1, 5)).rejects.toThrow(RangeError);
  await expect(transfer(dataSource, 1, 9, 5)).rejects.toThrow('not found');
  expect(await points()).toEqual([100, 10]);
});

test('many opposite transfers at once neither deadlock nor lose points', async () => {
  await Promise.all(
    Array.from({ length: 20 }, (_, i) => (i % 2 ? transfer(dataSource, 1, 2, 2) : transfer(dataSource, 2, 1, 1))),
  );
  expect(await points()).toEqual([90, 20]);
});
