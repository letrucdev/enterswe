import { parentPort, workerData } from 'node:worker_threads';

// #region worker
function roast(beans: number): number {
  let heat = 0;
  for (let i = 0; i < beans; i++) heat += Math.sqrt(i);
  return Math.round(heat);
}

parentPort!.postMessage(roast(workerData as number));
// #endregion worker
