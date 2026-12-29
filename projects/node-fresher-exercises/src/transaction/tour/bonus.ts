import { In, type DataSource } from 'typeorm';
import { LoyaltyAccount } from '../loyalty-account.ts';

export async function addBonus(dataSource: DataSource, ids: number[]): Promise<void> {
  await dataSource.transaction(async (manager) => {
    const accounts = await manager.find(LoyaltyAccount, {
      where: { id: In(ids) },
      order: { id: 'ASC' },
      lock: { mode: 'pessimistic_write' },
    });
    for (const account of accounts) {
      account.deposit(10);
      await manager.save(account);
    }
  });
}
