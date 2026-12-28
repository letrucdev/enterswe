import 'reflect-metadata';
import { readFile } from 'node:fs/promises';
import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { Client } from 'pg';
import { GenericContainer, Wait } from 'testcontainers';
import type { TestProject } from 'vitest/node';

declare module 'vitest' {
  interface ProvidedContext {
    serverUrl: string;
    redisUrl: string;
  }
}

export const TEMPLATE = 'cafe_template';

/** Runs once for the whole run: Redis, PostgreSQL, and one database with the tables in it, to be copied. */
export default async function startServices({ provide }: TestProject) {
  const [postgres, redis] = await Promise.all([
    new PostgreSqlContainer('postgres:17-alpine').start(),
    new GenericContainer('redis:8-alpine')
      .withExposedPorts(6379)
      .withWaitStrategy(Wait.forLogMessage('Ready to accept connections'))
      .start(),
  ]);
  const serverUrl = postgres.getConnectionUri();
  await execute(serverUrl, `CREATE DATABASE ${TEMPLATE}`);
  await execute(databaseUrl(serverUrl, TEMPLATE), await readFile('sql/schema.sql', 'utf8'));
  provide('serverUrl', serverUrl);
  provide('redisUrl', `redis://${redis.getHost()}:${redis.getMappedPort(6379)}`);
  return async () => {
    await Promise.all([postgres.stop(), redis.stop()]);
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
