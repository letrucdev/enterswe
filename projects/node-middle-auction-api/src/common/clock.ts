import type { EntityManager } from 'typeorm';

/** Whoever runs the query: a transaction, or the data source outside one. */
export type Queryable = Pick<EntityManager, 'query'>;

/** Replaced in tests. A class instead of an interface, because Nest needs a value to inject by. */
export abstract class Clock {
  abstract now(db: Queryable): Promise<Date>;
}

// #region clock
/**
 * Servers disagree by some milliseconds, the database is one. `clock_timestamp()` moves on inside a transaction,
 * `now()` would stay at its start: a bid that waited for a lock would keep the time from before it waited.
 */
export class DatabaseClock extends Clock {
  async now(db: Queryable): Promise<Date> {
    const [row] = await db.query<{ now: Date }[]>('SELECT clock_timestamp() AS now');
    return row!.now;
  }
}
// #endregion clock
