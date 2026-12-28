import { PostgreSqlContainer } from '@testcontainers/postgresql';
import type { TestProject } from 'vitest/node';

declare module 'vitest' {
  interface ProvidedContext {
    databaseUrl: string;
  }
}

/** Starts one PostgreSQL in Docker for the whole run. Without Docker, set TEST_DATABASE_URL: its tables are cleared. */
export default async function startPostgres({ provide }: TestProject) {
  if (process.env.TEST_DATABASE_URL) {
    provide('databaseUrl', process.env.TEST_DATABASE_URL);
    return;
  }
  const container = await new PostgreSqlContainer('postgres:17-alpine').start();
  provide('databaseUrl', container.getConnectionUri());
  return async () => {
    await container.stop();
  };
}
