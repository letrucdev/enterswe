import { setImmediate } from 'node:timers/promises';

export interface Sale {
  item: string;
  total: number;
}

const SLICE_MS = 10;

/** Works for at most ten milliseconds, then lets waiting requests run. */
export async function totalsByItem(sales: Iterable<Sale>): Promise<Map<string, number>> {
  const totals = new Map<string, number>();
  let sliceEnd = performance.now() + SLICE_MS;
  for (const { item, total } of sales) {
    totals.set(item, (totals.get(item) ?? 0) + total);
    if (performance.now() >= sliceEnd) {
      await setImmediate();
      sliceEnd = performance.now() + SLICE_MS;
    }
  }
  return totals;
}
