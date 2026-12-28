import { randomUUID } from 'node:crypto';
import { type INestApplication, type ModuleMetadata, StandardSchemaValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { inject } from 'vitest';
import { Clock } from '../../src/common/clock.ts';
import { databaseUrl, execute, TEMPLATE } from './start-postgres.ts';

export class FixedClock extends Clock {
  private instant = new Date();

  override now(): Date {
    return new Date(this.instant);
  }

  set(iso: string): void {
    this.instant = new Date(iso);
  }
}

// #region own-database
/** Copies the template, so every test file has its own database and files can run at the same time. */
export async function createDatabase(): Promise<string> {
  const serverUrl = inject('serverUrl');
  const name = `cafe_${randomUUID().replaceAll('-', '')}`;
  await execute(serverUrl, `CREATE DATABASE ${name} TEMPLATE ${TEMPLATE}`);
  return databaseUrl(serverUrl, name);
}
// #endregion own-database

export interface Cafe {
  app: INestApplication;
  clock: FixedClock;
  dataSource: DataSource;
}

export async function startCafe(metadata: ModuleMetadata): Promise<Cafe> {
  const clock = new FixedClock();
  const database = TypeOrmModule.forRoot({
    type: 'postgres',
    url: await createDatabase(),
    autoLoadEntities: true,
    parseInt8: true,
  });
  const testingModule = await Test.createTestingModule({
    ...metadata,
    imports: [database, ...(metadata.imports ?? [])],
  })
    .overrideProvider(Clock)
    .useValue(clock)
    .compile();
  const app = testingModule.createNestApplication({ logger: false });
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  await app.init();
  return { app, clock, dataSource: app.get(DataSource) };
}
