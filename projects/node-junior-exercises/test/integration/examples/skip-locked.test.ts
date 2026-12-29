import { afterAll, beforeAll, expect, test } from 'vitest';
import { takeAtTheSameTime } from '../../../src/examples/jobs/skip-locked.ts';
import { type Cafe, startCafe } from '../../support/cafe.ts';

let cafe: Cafe;

beforeAll(async () => {
  cafe = await startCafe({});
});

afterAll(() => cafe.app.close());

test('two servers take different tickets without waiting', async () => {
  const taken = await takeAtTheSameTime(cafe.dataSource);
  console.log(taken);
  expect(taken).toEqual({ a: [1, 2], b: [3, 4] });
});
