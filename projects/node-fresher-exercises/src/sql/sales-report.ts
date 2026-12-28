import type { Pool } from 'pg';

export interface DrinkSales {
  name: string;
  cups: number;
  revenue: number;
}

export async function salesByDrink(pool: Pool, from: Date, to: Date): Promise<DrinkSales[]> {
  const { rows } = await pool.query<DrinkSales>(
    `SELECT d.name,
            coalesce(sum(s.quantity), 0)::int           AS cups,
            coalesce(sum(s.quantity * d.price), 0)::int AS revenue
     FROM drink d
     LEFT JOIN sale s ON s.drink_id = d.id AND s.sold_at >= $1 AND s.sold_at < $2
     GROUP BY d.id
     ORDER BY revenue DESC, d.name`,
    [from, to],
  );
  return rows;
}
