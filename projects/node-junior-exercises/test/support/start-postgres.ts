import { readFile } from 'node:fs/promises';
import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { Client } from 'pg';
import type { TestProject } from 'vitest/node';

declare module 'vitest' {
  interface ProvidedContext {
    serverUrl: string;
  }
}

export const TEMPLATE = 'cafe_template';

/** Runs once for the whole run: one server, and one database with the tables in it, to be copied. */
export default async function startPostgres({ provide }: TestProject) {
  const container = await new PostgreSqlContainer('postgres:17-alpine').start();
  const serverUrl = container.getConnectionUri();
  await execute(serverUrl, `CREATE DATABASE ${TEMPLATE}`);
  await execute(databaseUrl(serverUrl, TEMPLATE), await readFile('sql/schema.sql', 'utf8'));
  provide('serverUrl', serverUrl);
  return async () => {
    await container.stop();
  };
}

export function databaseUrl(serverUrl: string, database: string): string {
  const url = new URL(serverUrl);
  url.pathname = `/${database}`;
  return url.href;
}

export async function execute(url: string, sql: string): Promise<void> {
  const client = new Client(url);
  await client.connect();
  try {
    await client.query(sql);
  } finally {
    await client.end();
  }
}
