import { Client } from 'pg';
import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
import { DATABASE_URL } from './database.ts';

// #region real
const db = new Client(DATABASE_URL);

beforeAll(async () => {
  await db.connect();
  await db.query('CREATE TEMP TABLE menu (name TEXT PRIMARY KEY)');
});
beforeEach(() => db.query('TRUNCATE menu'));
afterAll(() => db.end());

test('the database refuses the same name twice', async () => {
  await db.query("INSERT INTO menu VALUES ('latte')");
  await expect(db.query("INSERT INTO menu VALUES ('latte')")).rejects.toThrow('menu_pkey');
});
// #endregion real
