import { setTimeout } from 'node:timers/promises';
import { openStock } from './setup.ts';

const [a, b] = await openStock('tour_stock');
// #region lock
const read = "SELECT cups FROM tour_stock WHERE drink = 'latte' FOR UPDATE";
await a.query('BEGIN');
await b.query('BEGIN');
console.log('A reads', (await a.query(read)).rows[0]);
const waiting = b.query(read).then(({ rows }) => console.log('B reads', rows[0]));
await setTimeout(500);
console.log('A sells the cup');
await a.query("UPDATE tour_stock SET cups = 0 WHERE drink = 'latte'");
await a.query('COMMIT');
await waiting;
await b.query('COMMIT');
// #endregion lock
await a.end();
await b.end();
