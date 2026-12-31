import { expect, test } from 'vitest';
import { type Line, toReceipts } from '../src/receipt/receipts.ts';

// #region result
test('puts the lines into receipts in the order of their first line', () => {
  const lines = [
    { receiptId: 2, drink: 'latte', amount: 45_000 },
    { receiptId: 1, drink: 'mocha', amount: 50_000 },
    { receiptId: 2, drink: 'black tea', amount: 20_000 },
  ];
  expect(toReceipts(lines)).toEqual([
    { id: 2, lines: [lines[0], lines[2]], total: 65_000 },
    { id: 1, lines: [lines[1]], total: 50_000 },
  ]);
});
// #endregion result

// #region reads
/** Counts instead of measuring time, so that a busy computer does not change the result. */
function readsFor(size: number): number {
  let reads = 0;
  const lines: Line[] = Array.from({ length: size }, (_, i) => ({
    get receiptId() {
      reads++;
      return Math.floor(i / 3);
    },
    drink: 'latte',
    amount: 45_000,
  }));
  toReceipts(lines);
  return reads;
}

test('twice as many lines need about twice as many reads', () => {
  expect(readsFor(6_000) / readsFor(3_000)).toBeLessThan(2.5);
});

test('a very busy day takes less than two seconds', () => {
  const lines = Array.from({ length: 300_000 }, (_, i) => ({ receiptId: Math.floor(i / 3), drink: 'latte', amount: 45_000 }));
  const start = performance.now();
  expect(toReceipts(lines)).toHaveLength(100_000);
  expect(performance.now() - start).toBeLessThan(2_000);
});
// #endregion reads
