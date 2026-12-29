import { Pool } from 'pg';
import { url } from './url.ts';

const pool = new Pool({ connectionString: url });

const { rows } = await pool.query("SELECT 1::bigint AS id, 'Iced black coffee' AS name, 25000 AS price");
console.log(rows);

await pool.end();
