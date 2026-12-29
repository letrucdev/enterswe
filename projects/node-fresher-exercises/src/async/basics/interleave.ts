import { setTimeout as sleep } from 'node:timers/promises';

async function serve(table: string, ms: number): Promise<void> {
  console.log(`${table}: asks the database`);
  await sleep(ms); // Stands for a database query.
  console.log(`${table}: answers`);
}

await Promise.all([serve('Table A', 20), serve('Table B', 10)]);
