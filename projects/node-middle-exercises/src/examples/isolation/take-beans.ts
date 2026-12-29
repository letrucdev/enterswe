import { setTimeout } from 'node:timers/promises';
import type { DataSource } from 'typeorm';

// #region take
/** At least 1000 g must stay in the bar, all beans together. */
export function takeBeans(dataSource: DataSource, level: 'REPEATABLE READ' | 'SERIALIZABLE', bean: string): Promise<void> {
  return dataSource.transaction(level, async (manager) => {
    const [stock] = await manager.query<{ total: number }[]>('SELECT sum(grams)::int AS total FROM bean_stock');
    // Long enough for the other one to read the same total.
    await setTimeout(200);
    if (stock!.total - 800 < 1000) {
      throw new Error('Not enough would stay');
    }
    await manager.query('UPDATE bean_stock SET grams = grams - 800 WHERE bean = $1', [bean]);
  });
}
// #endregion take
