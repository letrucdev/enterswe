import type { DataSource } from 'typeorm';

// #region read-twice
/** Reads the stock two times in one transaction. In between, somebody else takes 400 g. */
export function readTwice(dataSource: DataSource, level: 'READ COMMITTED' | 'REPEATABLE READ'): Promise<number[]> {
  return dataSource.transaction(level, async (manager) => {
    const before = await manager.query<{ grams: number }[]>('SELECT grams FROM bean_stock');
    // `dataSource` uses another connection, so this is another transaction.
    await dataSource.query('UPDATE bean_stock SET grams = grams - 400');
    const after = await manager.query<{ grams: number }[]>('SELECT grams FROM bean_stock');
    return [before[0]!.grams, after[0]!.grams];
  });
}
// #endregion read-twice
