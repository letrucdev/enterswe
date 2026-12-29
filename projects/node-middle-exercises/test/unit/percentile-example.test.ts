import { expect, test } from 'vitest';
import { average, percentile } from '../../src/examples/load/percentile.ts';

test('the average hides the one who waited five seconds', () => {
  const times = [...Array<number>(94).fill(10), ...Array<number>(6).fill(1_000)];
  console.log(average(times), percentile(times, 50), percentile(times, 95));
  expect([average(times), percentile(times, 50), percentile(times, 95)]).toEqual([69.4, 10, 1_000]);
  const one = [...Array<number>(99).fill(10), 5_000];
  console.log(average(one), percentile(one, 95), percentile(one, 100));
  expect([average(one), percentile(one, 95), percentile(one, 100)]).toEqual([59.9, 10, 5_000]);
});
