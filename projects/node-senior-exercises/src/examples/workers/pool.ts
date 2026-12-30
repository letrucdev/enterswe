import { Worker } from 'node:worker_threads';
import { Piscina } from 'piscina';

const TASKS = 100;
const BEANS = 1_000;

// #region pool
const pool = new Piscina<number, number>({
  filename: new URL('roast-task.ts', import.meta.url).href,
  maxThreads: 2,
});
const heats = await Promise.all([pool.run(1_000), pool.run(2_000), pool.run(3_000)]);
console.log(heats, `${pool.threads.length} threads`);
// #endregion pool

const inPool = performance.now();
for (let i = 0; i < TASKS; i++) await pool.run(BEANS);
console.log(`pool: ${((performance.now() - inPool) / TASKS).toFixed(2)} ms per task`);

const newWorkers = performance.now();
for (let i = 0; i < TASKS; i++) {
  const worker = new Worker(new URL('roast.worker.ts', import.meta.url), { workerData: BEANS });
  await new Promise((resolve) => worker.once('exit', resolve));
}
console.log(`new worker: ${((performance.now() - newWorkers) / TASKS).toFixed(2)} ms per task`);
await pool.close();
