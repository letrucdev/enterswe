import { setTimeout as sleep } from 'node:timers/promises';
import { afterEach, expect, test, vi } from 'vitest';

/** Imports an example file and returns the lines it printed, waiting `ms` for its timers. */
async function run(load: () => Promise<unknown>, ms = 0): Promise<string[]> {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {});
  await load();
  await sleep(ms);
  return log.mock.calls.map((args) => args.join(' '));
}

afterEach(() => {
  vi.restoreAllMocks();
});

test('takes the next order while the timer is waiting', async () => {
  expect(await run(() => import('../../src/async/basics/order.ts'), 150)).toEqual([
    'took the order of table 1',
    'took the order of table 2',
    'coffee for table 1 is ready',
  ]);
});

test('runs the current code, then promises, then timers', async () => {
  expect(await run(() => import('../../src/async/basics/turns.ts'), 20)).toEqual([
    '1. running code',
    '2. promise',
    '3. timer',
  ]);
});

test('serves another table while one waits', async () => {
  expect(await run(() => import('../../src/async/basics/interleave.ts'))).toEqual([
    'Table A: asks the database',
    'Table B: asks the database',
    'Table B: answers',
    'Table A: answers',
  ]);
});

test('sees the changed value after await', async () => {
  expect(await run(() => import('../../src/async/basics/stale.ts'))).toEqual([
    'before await: 25000',
    'after await: 30000',
  ]);
});

test('reports each result of allSettled', async () => {
  expect(await run(() => import('../../src/async/basics/settled.ts'))).toEqual([
    'fulfilled got sugar',
    'rejected Error: out of milk',
  ]);
});

test('two workers never take the same item', async () => {
  expect(await run(() => import('../../src/async/basics/shared-queue.ts'))).toEqual([
    'An takes job 0: milk',
    'Binh takes job 1: sugar',
    'An takes job 2: ice',
  ]);
});

test('a long loop delays the timer', async () => {
  const lines = await run(() => import('../../src/async/blocking.ts'), 30);
  expect(lines[0]).toMatch(/^loop finished after/);
  expect(Number(lines[1]?.match(/(\d+) ms$/)?.[1])).toBeGreaterThanOrEqual(500);
});

test('both customers get the last cup', async () => {
  expect(await run(() => import('../../src/async/race.ts'))).toEqual([
    'An gets a cup, 0 left',
    'Binh gets a cup, -1 left',
  ]);
});
