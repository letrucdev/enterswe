import type { Pool } from 'pg';

export interface DrinkRow {
  id: string;
  name: string;
  price: number;
}

// #region unsafe
/** Broken on purpose: the keyword becomes part of the SQL. */
export async function findDrinksUnsafe(pool: Pool, keyword: string): Promise<DrinkRow[]> {
  const { rows } = await pool.query<DrinkRow>(
    `SELECT id, name, price FROM drink WHERE price < 100000 AND name = '${keyword}'`,
  );
  return rows;
}
// #endregion unsafe

// #region safe
export async function findDrinks(pool: Pool, keyword: string): Promise<DrinkRow[]> {
  const { rows } = await pool.query<DrinkRow>(
    'SELECT id, name, price FROM drink WHERE price < 100000 AND name = $1',
    [keyword],
  );
  return rows;
}
// #endregion safe
