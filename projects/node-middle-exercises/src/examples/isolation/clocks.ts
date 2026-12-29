import type { DataSource } from 'typeorm';

// #region clocks
/** @returns by how many seconds each clock moved while the transaction slept for one second */
export function compareClocks(dataSource: DataSource): Promise<{ now: number; clock_timestamp: number }> {
  return dataSource.transaction(async (manager) => {
    const read = () => manager.query<{ now: Date; clock: Date }[]>('SELECT now(), clock_timestamp() AS clock');
    const [before] = await read();
    await manager.query('SELECT pg_sleep(1)');
    const [after] = await read();
    const seconds = (from: Date, to: Date) => Math.round((to.getTime() - from.getTime()) / 1000);
    return { now: seconds(before!.now, after!.now), clock_timestamp: seconds(before!.clock, after!.clock) };
  });
}
// #endregion clocks
