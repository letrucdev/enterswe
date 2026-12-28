import { setTimeout as sleep } from 'node:timers/promises';
import { expect, test } from 'vitest';
import { mapWithLimit } from '../../src/async/map-with-limit.ts';

test('keeps the order and never runs more than the limit', async () => {
  let running = 0;
  let mostRunning = 0;

  const results = await mapWithLimit([30, 5, 20, 1, 10], 2, async (ms) => {
    mostRunning = Math.max(mostRunning, ++running);
    await sleep(ms);
    running--;
    return ms * 2;
  });

  expect(results).toEqual([60, 10, 40, 2, 20]);
  expect(mostRunning).toBe(2);
});

test('fails when one call fails', async () => {
  const work = (item: number) => (item === 2 ? Promise.reject(new Error('supplier is down')) : Promise.resolve(item));
  await expect(mapWithLimit([1, 2, 3], 2, work)).rejects.toThrow('supplier is down');
});
