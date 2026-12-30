import { once } from 'node:events';
import { Worker } from 'node:worker_threads';

// #region main
const worker = new Worker(new URL('roast.worker.ts', import.meta.url), { workerData: 200_000_000 });
const timer = setInterval(() => console.log('Serving other customers'), 50);
const [heat] = (await once(worker, 'message')) as [number];
clearInterval(timer);
console.log(`Roasted, heat ${heat}`);
// #endregion main
