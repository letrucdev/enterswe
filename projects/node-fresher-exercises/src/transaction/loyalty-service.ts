import { In, type DataSource } from 'typeorm';
import { LoyaltyAccount } from './loyalty-account.ts';

// #region broken
/** Broken on purpose: the repository runs on another connection, outside the transaction. */
export async function depositThenFail(dataSource: DataSource, accountId: number): Promise<void> {
  await dataSource.transaction(async () => {
    await dataSource.getRepository(LoyaltyAccount).increment({ id: accountId }, 'points', 50);
    throw new Error('Something failed later');
  });
}
// #endregion broken

// #region transfer
export async function transfer(dataSource: DataSource, fromId: number, toId: number, points: number): Promise<void> {
  if (!Number.isInteger(points) || points <= 0) {
    throw new RangeError('Points must be a positive whole number');
  }
  if (fromId === toId) {
    throw new RangeError('The two accounts must be different');
  }
  await dataSource.transaction(async (manager) => {
    // Lock both rows in the order of their ids, so two opposite transfers cannot deadlock.
    const accounts = await manager.find(LoyaltyAccount, {
      where: { id: In([fromId, toId]) },
      order: { id: 'ASC' },
      lock: { mode: 'pessimistic_write' },
    });
    const from = accounts.find(({ id }) => id === fromId);
    const to = accounts.find(({ id }) => id === toId);
    if (!from || !to) {
      throw new Error('Account not found');
    }
    to.deposit(points);
    await manager.save(to);
    from.withdraw(points);
    await manager.save(from);
  });
}
// #endregion transfer
