import type { INestApplication } from '@nestjs/common';
import { ClientsModule, type MicroserviceOptions } from '@nestjs/microservices';
import { Test } from '@nestjs/testing';
import { Kafka, logLevel } from 'kafkajs';
import type { StartedTestContainer } from 'testcontainers';
import { afterAll, beforeAll, beforeEach, expect, test, vi } from 'vitest';
import { Bar } from '../../src/examples/kafka/bar.ts';
import { BrokenScreen } from '../../src/examples/kafka/broken-screen.ts';
import { kafkaOptions } from '../../src/examples/kafka/options.ts';
import { partitionOf } from '../../src/examples/kafka/partitions.ts';
import { Screen } from '../../src/examples/kafka/screen.ts';
import { startKafka } from '../support/kafka.ts';

let container: StartedTestContainer;
let broker: string;
const apps: INestApplication[] = [];
const log = vi.spyOn(console, 'log');
const lines = () => log.mock.calls.flat() as string[];

beforeAll(async () => {
  ({ container, broker } = await startKafka());
  const admin = new Kafka({ brokers: [broker], logLevel: logLevel.NOTHING }).admin();
  await admin.connect();
  await admin.createTopics({
    waitForLeaders: true,
    topics: [
      { topic: 'drinks', numPartitions: 6 },
      { topic: 'repairs', numPartitions: 1 },
    ],
  });
  await admin.disconnect();
}, 120_000);
beforeEach(() => log.mockClear());
afterAll(async () => {
  await Promise.all(apps.map((app) => app.close()));
  await container?.stop();
});

async function start(group: string, controller: typeof Screen | typeof BrokenScreen): Promise<INestApplication> {
  const testingModule = await Test.createTestingModule({
    imports: [ClientsModule.register([{ name: 'KAFKA', ...kafkaOptions(broker, `${group}-sender`) }])],
    controllers: [controller],
    providers: [Bar],
  }).compile();
  const app = testingModule.createNestApplication({ logger: false });
  app.connectMicroservice<MicroserviceOptions>(kafkaOptions(broker, group));
  await app.startAllMicroservices();
  await app.init();
  apps.push(app);
  return app;
}

test('one table is always in one partition, until the number of partitions changes', () => {
  const tables = ['table 1', 'table 2', 'table 5'];
  const six = tables.map((table) => partitionOf(table, 6));
  const eight = tables.map((table) => partitionOf(table, 8));
  console.log('6 partitions:', six);
  console.log('8 partitions:', eight);
  expect(tables.map((table) => partitionOf(table, 6))).toEqual(six);
  expect(eight).not.toEqual(six);
});

test('messages with one key keep their order, and a second group reads them all again', { timeout: 60_000 }, async () => {
  const app = await start('screen', Screen);
  const bar = app.get(Bar);
  await bar.finished('table 5', 'Iced black coffee');
  await bar.finished('table 5', 'Peach tea');
  await bar.finished('table 2', 'White coffee');
  await expect.poll(() => lines().length, { timeout: 20_000 }).toBe(3);
  const first = lines();
  expect(first.filter((line) => line.includes('table 5')).map((line) => line.split(', ').at(-1))).toEqual(['Iced black coffee', 'Peach tea']);
  log.mockClear();
  await start('statistics', Screen);
  await expect.poll(() => lines().length, { timeout: 20_000 }).toBe(3);
  expect(lines().sort()).toEqual(first.sort());
});

test('an error brings the message back, and the one behind it waits', { timeout: 60_000 }, async () => {
  const app = await start('repairs', BrokenScreen);
  const producer = new Kafka({ brokers: [broker], logLevel: logLevel.NOTHING }).producer();
  await producer.connect();
  await producer.send({
    topic: 'repairs',
    messages: ['Iced black coffee', 'Peach tea'].map((drink) => ({ value: JSON.stringify({ drink }) })),
  });
  await producer.disconnect();
  await expect.poll(lines, { timeout: 40_000 }).toEqual(['Iced black coffee: error', 'Iced black coffee: error', 'Iced black coffee: shown', 'Peach tea: shown']);
  expect(app).toBeDefined();
});
