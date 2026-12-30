import { type Line, toReceipts } from './receipts.ts';

const LINES = 30_000;
const LINES_PER_RECEIPT = 3;

const lines: Line[] = Array.from({ length: LINES }, (_, i) => ({
  receiptId: Math.floor(i / LINES_PER_RECEIPT),
  drink: 'latte',
  amount: 45_000,
}));
const start = performance.now();
const receipts = toReceipts(lines);
console.log(`${receipts.length} receipts in ${(performance.now() - start).toFixed(0)} ms`);
