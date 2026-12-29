import { setTimeout as sleep } from 'node:timers/promises';

const queue = ['milk', 'sugar', 'ice'].entries();

async function worker(name: string): Promise<void> {
  for (const [index, item] of queue) {
    console.log(`${name} takes job ${index}: ${item}`);
    await sleep(10);
  }
}

await Promise.all([worker('An'), worker('Binh')]);
