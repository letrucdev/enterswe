import { Pool } from 'pg';
import { url } from './url.ts';

const pool = new Pool({ connectionString: url });

const { rows } = await pool.query(
  'SELECT $1::bigint AS id, $2::text AS name, $3::int AS price',
  [1, 'Đen đá', 25000],
);
console.log(rows);

await pool.end();
