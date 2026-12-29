import { openStock } from './setup.ts';

const [db, other] = await openStock('tour_rollback');
const latte = "SELECT cups FROM tour_rollback WHERE drink = 'latte'";
// #region rollback
await db.query('BEGIN');
await db.query("UPDATE tour_rollback SET cups = 0 WHERE drink = 'latte'");
console.log((await db.query(latte)).rows);
console.log((await other.query(latte)).rows);
await db.query('ROLLBACK');
console.log((await db.query(latte)).rows);
// #endregion rollback
await db.end();
await other.end();
