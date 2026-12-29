import { openStock } from './setup.ts';

const [a, b] = await openStock('tour_deadlock');
const lock = 'SELECT cups FROM tour_deadlock WHERE drink = $1 FOR UPDATE';
// #region deadlock
await a.query('BEGIN');
await b.query('BEGIN');
await a.query(lock, ['latte']);
await b.query(lock, ['mocha']);

const results = await Promise.allSettled([
  a.query(lock, ['mocha']).then(() => a.query('COMMIT')),
  b.query(lock, ['latte']).then(() => b.query('COMMIT')),
]);
for (const result of results) {
  if (result.status === 'rejected') console.log((result.reason as Error).message);
}
// #endregion deadlock
await a.query('ROLLBACK');
await b.query('ROLLBACK');
await a.end();
await b.end();
