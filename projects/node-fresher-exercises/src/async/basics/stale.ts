import { setTimeout as sleep } from 'node:timers/promises';

let price = 25_000;

async function bill(): Promise<void> {
  console.log('trước await:', price);
  await sleep(10);
  console.log('sau await:', price);
}

const pending = bill();
price = 30_000;
await pending;
