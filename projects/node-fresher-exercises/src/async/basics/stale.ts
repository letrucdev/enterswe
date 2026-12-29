import { setTimeout as sleep } from 'node:timers/promises';

let price = 25_000;

async function bill(): Promise<void> {
  console.log('before await:', price);
  await sleep(10);
  console.log('after await:', price);
}

const pending = bill();
price = 30_000;
await pending;
