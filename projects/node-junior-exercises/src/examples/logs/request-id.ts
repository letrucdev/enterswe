import { AsyncLocalStorage } from 'node:async_hooks';
import { setTimeout as sleep } from 'node:timers/promises';

// #region storage
const requestId = new AsyncLocalStorage<string>();
const log = (message: string) => console.log(requestId.getStore(), message);

async function makeDrink(ms: number) {
  log('bắt đầu pha');
  await sleep(ms);
  log('pha xong');
}

await Promise.all([
  requestId.run('A', () => makeDrink(20)),
  requestId.run('B', () => makeDrink(10)),
]);
// #endregion storage
