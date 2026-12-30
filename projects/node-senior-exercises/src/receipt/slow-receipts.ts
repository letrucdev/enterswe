import type { Line, Receipt } from './receipts.ts';

// #region slow
export function toReceipts(lines: Line[]): Receipt[] {
  const ids = lines.map((line) => line.receiptId).filter((id, i, all) => all.indexOf(id) === i);
  return ids.map((id) => {
    const own = lines.filter((line) => line.receiptId === id);
    return { id, lines: own, total: own.reduce((sum, line) => sum + line.amount, 0) };
  });
}
// #endregion slow
