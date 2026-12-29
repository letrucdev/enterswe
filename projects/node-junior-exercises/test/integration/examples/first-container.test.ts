// #region container
import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { Client } from 'pg';
import { expect, test } from 'vitest';

test('a real PostgreSQL that lives as long as the test', { timeout: 60_000 }, async () => {
  await using container = await new PostgreSqlContainer('postgres:17-alpine').start();
  const client = new Client(container.getConnectionUri());
  await client.connect();

  const { rows } = await client.query('SELECT 25000 + 5000 AS price');

  expect(rows).toEqual([{ price: 30000 }]);
  await client.end();
});
// #endregion container
