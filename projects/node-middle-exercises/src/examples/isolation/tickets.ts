import { setTimeout } from 'node:timers/promises';
import type { DataSource, EntityManager } from 'typeorm';

type Row = { last: number };

// #region one
export async function lockAndRead(manager: EntityManager): Promise<number> {
  const [row] = await manager.query<Row[]>(
    'SELECT (SELECT max(number) FROM ticket) AS last FROM branch WHERE id = 1 FOR UPDATE',
  );
  return row!.last;
}
// #endregion one

// #region two
export async function lockThenRead(manager: EntityManager): Promise<number> {
  await manager.query('SELECT id FROM branch WHERE id = 1 FOR UPDATE');
  const [row] = await manager.query<Row[]>('SELECT max(number) AS last FROM ticket');
  return row!.last;
}
// #endregion two

// #region ticket
export function takeTicket(dataSource: DataSource, readLast: typeof lockThenRead): Promise<number> {
  return dataSource.transaction(async (manager) => {
    const number = (await readLast(manager)) + 1;
    // Long enough for the next guest to press the button and wait for the lock.
    await setTimeout(200);
    await manager.query('INSERT INTO ticket (branch_id, number) VALUES (1, $1)', [number]);
    return number;
  });
}
// #endregion ticket
