import { expect, test } from 'vitest';
import { type Sale, totalsByItem } from '../../src/report/daily-report.ts';

function* sales(count: number): Generator<Sale> {
  for (let n = 0; n < count; n++) {
    yield { item: n % 2 ? 'Peach tea' : 'White coffee', total: 1 };
  }
}

test('adds up a million sales', async () => {
  const totals = await totalsByItem(sales(1_000_000));
  expect(Object.fromEntries(totals)).toEqual({ 'White coffee': 500_000, 'Peach tea': 500_000 });
});

test('other work gets its turn in between', async () => {
  let turns = 0;
  let done = false;
  const wait = () => {
    if (!done) {
      turns++;
      setImmediate(wait);
    }
  };
  setImmediate(wait);
  await totalsByItem(sales(3_000_000));
  done = true;
  // Without the pauses, the loop would finish before the first turn.
  expect(turns).toBeGreaterThan(2);
});
