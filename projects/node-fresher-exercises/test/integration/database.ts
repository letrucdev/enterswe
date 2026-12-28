import { readFile } from 'node:fs/promises';
import { DataSource, type Logger } from 'typeorm';
import { LoyaltyAccount } from '../../src/transaction/loyalty-account.ts';
import { Category, Drink } from '../../src/typeorm/entities.ts';

// Needs PostgreSQL: run "docker compose up -d" first. The tables are dropped and created again.
export const DATABASE_URL = process.env.TEST_DATABASE_URL ?? 'postgres://cafe:cafe@localhost:5434/cafe';

export async function openDatabase(logger?: Logger): Promise<DataSource> {
  const dataSource = await new DataSource({
    type: 'postgres',
    url: DATABASE_URL,
    entities: [Category, Drink, LoyaltyAccount],
    parseInt8: true,
    ...(logger && { logger }),
  }).initialize();
  await dataSource.query('DROP TABLE IF EXISTS sale, drink, category, loyalty_account');
  await dataSource.query(await readFile('src/sql/schema.sql', 'utf8'));
  return dataSource;
}
