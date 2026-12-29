import { Client } from 'pg';
import { url } from './url.ts';

const db = new Client(url);
await db.connect();
await db.query(`
  CREATE TEMP TABLE drink (id INTEGER PRIMARY KEY, name TEXT);
  CREATE TEMP TABLE sale (drink_id INTEGER, quantity INTEGER);
  INSERT INTO drink VALUES (1, 'Iced black coffee'), (2, 'White coffee');
  INSERT INTO sale VALUES (1, 2), (1, 1)`);
// #region join
const select = 'SELECT d.name, s.quantity FROM drink d LEFT JOIN sale s ON s.drink_id = d.id';
const order = 'ORDER BY d.id, s.quantity';

const onJoin = await db.query(`${select} AND s.quantity > 1 ${order}`);
const inWhere = await db.query(`${select} WHERE s.quantity > 1 ${order}`);
console.log(onJoin.rows);
console.log(inWhere.rows);
// #endregion join
// #region group
const report = await db.query(`
  SELECT d.name, coalesce(sum(s.quantity), 0)::int AS cups
  FROM drink d LEFT JOIN sale s ON s.drink_id = d.id
  GROUP BY d.id
  ORDER BY cups DESC, d.name`);
console.log(report.rows);
// #endregion group
await db.end();
