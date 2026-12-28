import { pbkdf2, pbkdf2Sync } from 'node:crypto';
import { monitorEventLoopDelay } from 'node:perf_hooks';
import { setTimeout } from 'node:timers/promises';
import { promisify } from 'node:util';
import { totalsByItem } from '../src/report/daily-report.ts';

const HASH = ['a password', 'salt', 1_000_000, 32, 'sha256'] as const;
const SALES = Array.from({ length: 3_000_000 }, (_, n) => ({ item: `item ${n % 50}`, total: n }));

function totalsInOneGo(): Map<string, number> {
  const totals = new Map<string, number>();
  for (const { item, total } of SALES) {
    totals.set(item, (totals.get(item) ?? 0) + total);
  }
  return totals;
}

// #region measure
/** How long work takes, and how long everybody else had to wait for the event loop meanwhile. */
async function measure(name: string, work: () => unknown): Promise<void> {
  const delay = monitorEventLoopDelay({ resolution: 1 });
  delay.enable();
  await setTimeout(50);
  const started = performance.now();
  await work();
  const took = performance.now() - started;
  await setTimeout(50);
  delay.disable();
  console.log(`${name.padEnd(28)} took ${took.toFixed(0)} ms, longest wait ${(delay.max / 1e6).toFixed(0)} ms`);
}
// #endregion measure

// #region compare
await measure('hash, on the event loop', () => pbkdf2Sync(...HASH));
await measure('hash, in the thread pool', () => promisify(pbkdf2)(...HASH));
await measure('report, in one go', totalsInOneGo);
await measure('report, in slices', () => totalsByItem(SALES));
// #endregion compare
