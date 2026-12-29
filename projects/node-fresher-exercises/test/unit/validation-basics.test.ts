import request from 'supertest';
import { afterEach, expect, test, vi } from 'vitest';
import { app } from '../../src/validation/basics/order-app.ts';

/** Imports an example file and returns what it printed. */
async function run(load: () => Promise<unknown>): Promise<unknown[][]> {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {});
  await load();
  return log.mock.calls;
}

afterEach(() => {
  vi.restoreAllMocks();
});

test('drops fields that the schema does not name', async () => {
  expect(await run(() => import('../../src/validation/basics/first-schema.ts'))).toEqual([
    [{ drink: 'Iced black coffee', cups: 2 }],
  ]);
});

test('lists every problem', async () => {
  expect(await run(() => import('../../src/validation/basics/safe-parse.ts'))).toEqual([
    [
      [
        ['drink', 'Drink name is required'],
        ['cups', 'At least 1 cup'],
      ],
    ],
  ]);
});

test('turns text into a number and a date', async () => {
  expect(await run(() => import('../../src/validation/basics/convert.ts'))).toEqual([
    [13],
    [new Date('2026-03-01T11:00:00Z')],
    [false],
  ]);
});

test('checks two fields together', async () => {
  expect(await run(() => import('../../src/validation/basics/refine.ts'))).toEqual([
    [true],
    ['Closing time must be after opening time'],
  ]);
});

test('answers 400 for a wrong order and 201 for a good one', async () => {
  const bad = await request(app).post('/api/orders').send({ drink: 'Iced black coffee', cups: 0 }).expect(400);
  expect(bad.body).toEqual({ errors: ['At least 1 cup'] });
  await request(app).post('/api/orders').send({ drink: 'Iced black coffee', cups: 2 }).expect(201);
});
