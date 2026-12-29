import type { DataSource, EntityManager } from 'typeorm';

const TAKE_TWO = 'SELECT id FROM ticket ORDER BY id LIMIT 2 FOR UPDATE SKIP LOCKED';

export async function takeAtTheSameTime(dataSource: DataSource) {
  await dataSource.query('CREATE TABLE ticket (id int PRIMARY KEY)');
  await dataSource.query('INSERT INTO ticket VALUES (1), (2), (3), (4), (5)');
  // #region take
  const take = (manager: EntityManager) => manager.query<{ id: number }[]>(TAKE_TWO);

  return dataSource.transaction(async (serverA) => {
    const a = await take(serverA);
    // A has not committed, so its two rows are still locked.
    const b = await dataSource.transaction(take);
    return { a: a.map((row) => row.id), b: b.map((row) => row.id) };
  });
  // #endregion take
}
