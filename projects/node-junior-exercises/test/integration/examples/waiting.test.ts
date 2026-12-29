import { Client } from 'pg';
import { afterAll, beforeAll, expect, inject, test } from 'vitest';

const first = new Client(inject('serverUrl'));
const second = new Client(inject('serverUrl'));

beforeAll(async () => {
  await Promise.all([first.connect(), second.connect()]);
  await first.query('CREATE TABLE seat (id int PRIMARY KEY, owner text); INSERT INTO seat VALUES (1, NULL)');
});

afterAll(() => Promise.all([first.end(), second.end()]));

// #region waiting
const TAKE = 'UPDATE seat SET owner = $1 WHERE id = 1 AND owner IS NULL';
const WAITING = "SELECT count(*)::int AS n FROM pg_stat_activity WHERE wait_event_type = 'Lock'";

test('the second writer waits, then finds the seat taken', async () => {
  await first.query('BEGIN');
  await first.query(TAKE, ['An']);
  const late = second.query(TAKE, ['Bình']);
  await expect.poll(async () => (await first.query<{ n: number }>(WAITING)).rows[0]?.n).toBe(1);
  await first.query('COMMIT');
  expect((await late).rowCount).toBe(0);
});
// #endregion waiting
