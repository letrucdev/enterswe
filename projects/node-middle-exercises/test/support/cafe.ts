import { randomUUID } from 'node:crypto';
import { type INestApplication, type ModuleMetadata, StandardSchemaValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { inject } from 'vitest';
import { databaseUrl, execute, TEMPLATE } from './start-services.ts';

export interface Cafe {
  app: INestApplication;
  dataSource: DataSource;
}

/** Every test file gets its own copy of the database, so files can run at the same time. */
export async function startCafe(metadata: ModuleMetadata): Promise<Cafe> {
  process.env.REDIS_URL = inject('redisUrl');
  const serverUrl = inject('serverUrl');
  const name = `cafe_${randomUUID().replaceAll('-', '')}`;
  await execute(serverUrl, `CREATE DATABASE ${name} TEMPLATE ${TEMPLATE}`);
  const database = TypeOrmModule.forRoot({
    type: 'postgres',
    url: databaseUrl(serverUrl, name),
    autoLoadEntities: true,
    parseInt8: true,
  });
  const testingModule = await Test.createTestingModule({
    ...metadata,
    imports: [database, ...(metadata.imports ?? [])],
  }).compile();
  const app = testingModule.createNestApplication({ logger: false });
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  app.enableShutdownHooks();
  await app.init();
  return { app, dataSource: app.get(DataSource) };
}

export async function placeOrder(dataSource: DataSource, customerId = 'lan'): Promise<number> {
  const [order] = await dataSource.query<{ id: number }[]>(
    'INSERT INTO cafe_order (customer_id) VALUES ($1) RETURNING id',
    [customerId],
  );
  return order!.id;
}
