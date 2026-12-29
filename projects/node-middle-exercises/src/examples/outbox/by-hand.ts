import type { DataSource, EntityManager } from 'typeorm';

// #region finish
/** The drink and its message: both are saved, or neither. */
export async function finishDrink(dataSource: DataSource, name: string): Promise<void> {
  await dataSource.transaction(async (manager) => {
    await manager.query('INSERT INTO finished_drink (name) VALUES ($1)', [name]);
    await manager.query('INSERT INTO outbox (text) VALUES ($1)', [`${name} is ready`]);
  });
}
// #endregion finish

export type Send = (id: number, text: string) => Promise<void>;

// #region relay
/** Sends what is in the table, oldest first. A message is deleted once it is sent. */
export async function relay(dataSource: DataSource, send: Send): Promise<void> {
  const messages = await dataSource.query<{ id: number; text: string }[]>('SELECT id, text FROM outbox ORDER BY id');
  for (const { id, text } of messages) {
    await send(id, text);
    await dataSource.query('DELETE FROM outbox WHERE id = $1', [id]);
  }
}
// #endregion relay

// #region receive
/** Does `work` for the first delivery of a message only. */
export async function receiveOnce(
  dataSource: DataSource,
  messageId: number,
  work: (manager: EntityManager) => Promise<void>,
): Promise<void> {
  await dataSource.transaction(async (manager) => {
    const added = await manager.query<unknown[]>(
      'INSERT INTO inbox VALUES ($1) ON CONFLICT DO NOTHING RETURNING message_id',
      [messageId],
    );
    if (added.length > 0) {
      await work(manager);
    }
  });
}
// #endregion receive
