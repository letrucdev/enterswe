import { Client } from 'pg';

export const url = process.env.TEST_DATABASE_URL ?? 'postgres://cafe:cafe@localhost:5434/cafe';

/** A table of its own, because two connections cannot share a temporary table. */
export async function openStock(table: string): Promise<[Client, Client]> {
  const a = new Client(url);
  const b = new Client(url);
  await a.connect();
  await b.connect();
  await a.query(`DROP TABLE IF EXISTS ${table}`);
  await a.query(`CREATE TABLE ${table} (drink TEXT PRIMARY KEY, cups INTEGER NOT NULL)`);
  await a.query(`INSERT INTO ${table} VALUES ('latte', 1), ('mocha', 1)`);
  return [a, b];
}
