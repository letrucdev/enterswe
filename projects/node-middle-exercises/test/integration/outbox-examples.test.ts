import { readFile } from 'node:fs/promises';
import { OutboxModule, OutboxStorage } from '@nestjs/outbox';
import { fromTypeOrm, PostgresOutboxStore } from '@nestjs/outbox/postgres';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, beforeEach, expect, test, vi } from 'vitest';
import { finishDrink, receiveOnce, relay } from '../../src/examples/outbox/by-hand.ts';
import { LabelPrinter, Till } from '../../src/examples/outbox/labels.ts';
import { type Cafe, placeOrder, startCafe } from '../support/cafe.ts';

let cafe: Cafe;
const log = vi.spyOn(console, 'log');
const lines = () => log.mock.calls.flat() as string[];
beforeAll(async () => {
  cafe = await startCafe({
    imports: [OutboxModule.forRoot({ relay: { pollInterval: '1s' } })],
    providers: [
      Till,
      LabelPrinter,
      {
        provide: PostgresOutboxStore,
        inject: [DataSource, OutboxStorage],
        useFactory: (dataSource: DataSource, storage: OutboxStorage) =>
          new PostgresOutboxStore({ executor: fromTypeOrm(dataSource) }, storage),
      },
    ],
  });
  await cafe.dataSource.query(await readFile('src/examples/outbox/schema.sql', 'utf8'));
});
afterAll(() => cafe?.app.close());
beforeEach(async () => {
  log.mockClear();
  await cafe.dataSource.query('TRUNCATE finished_drink, outbox, inbox RESTART IDENTITY');
});

test('a message waits in the table until it can be sent', async () => {
  let online = false;
  const send = (id: number, text: string) => {
    console.log(online ? `send ${id}: ${text}` : 'no network');
    return online ? Promise.resolve() : Promise.reject(new Error('offline'));
  };
  await finishDrink(cafe.dataSource, 'Iced black coffee');
  await expect(relay(cafe.dataSource, send)).rejects.toThrow('offline');
  online = true;
  await relay(cafe.dataSource, send);
  await relay(cafe.dataSource, send);
  expect(lines()).toEqual(['no network', 'send 1: Iced black coffee is ready']);
});

test('a relay that stops between sending and deleting sends again, and the inbox lets one through', async () => {
  await finishDrink(cafe.dataSource, 'Iced black coffee');
  const screen = async (id: number, text: string) => {
    console.log(`receive ${id}`);
    await receiveOnce(cafe.dataSource, id, () => Promise.resolve(console.log(`show: ${text}`)));
  };
  const stopped = relay(cafe.dataSource, async (id, text) => {
    await screen(id, text);
    throw new Error('stopped');
  });
  await expect(stopped).rejects.toThrow('stopped');
  await relay(cafe.dataSource, screen);
  expect(lines()).toEqual(['receive 1', 'show: Iced black coffee is ready', 'receive 1']);
});

test('a drink that is not saved leaves no message', async () => {
  await expect(finishDrink(cafe.dataSource, null as never)).rejects.toThrow('finished_drink');
  await expect(cafe.dataSource.query('SELECT * FROM outbox')).resolves.toEqual([]);
});

test('the library delivers the message to its handler', async () => {
  const id = await placeOrder(cafe.dataSource);
  await cafe.app.get(Till).pay(id);
  await expect.poll(lines, { timeout: 5_000 }).toEqual([`Printing the label of order ${id}`]);
});
