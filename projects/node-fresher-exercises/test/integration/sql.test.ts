import { Pool } from 'pg';
import { afterAll, beforeAll, expect, test } from 'vitest';
import type { DataSource } from 'typeorm';
import { findDrinks, findDrinksUnsafe } from '../../src/sql/find-drinks.ts';
import { salesByDrink } from '../../src/sql/sales-report.ts';
import { DATABASE_URL, openDatabase } from './database.ts';

let dataSource: DataSource;
let pool: Pool;

beforeAll(async () => {
  dataSource = await openDatabase();
  pool = new Pool({ connectionString: DATABASE_URL });
  await pool.query(`
    INSERT INTO category (name) VALUES ('Cà phê');
    INSERT INTO drink (category_id, name, price) VALUES (1, 'Đen đá', 25000), (1, 'Bạc xỉu', 35000), (1, 'Thử nghiệm', 900000);
    INSERT INTO sale (drink_id, quantity, sold_at) VALUES
      (1, 2, '2026-03-01T00:00:00Z'), (1, 1, '2026-03-01T23:59:59Z'), (1, 9, '2026-03-02T00:00:00Z')`);
});

afterAll(async () => {
  await pool.end();
  await dataSource.destroy();
});

// #region injection
const ATTACK = "' OR 1=1 --";

test('text glued into SQL can change the query', async () => {
  expect((await findDrinksUnsafe(pool, ATTACK)).map((drink) => drink.name)).toContain('Thử nghiệm');
});

test('a parameter stays a value', async () => {
  expect(await findDrinks(pool, ATTACK)).toEqual([]);
  expect(await findDrinks(pool, 'Đen đá')).toHaveLength(1);
});
// #endregion injection

test('the report includes drinks without sales and leaves out the end of the range', async () => {
  const report = await salesByDrink(pool, new Date('2026-03-01T00:00:00Z'), new Date('2026-03-02T00:00:00Z'));
  expect(report).toEqual([
    { name: 'Đen đá', cups: 3, revenue: 75_000 },
    { name: 'Bạc xỉu', cups: 0, revenue: 0 },
    { name: 'Thử nghiệm', cups: 0, revenue: 0 },
  ]);
});
