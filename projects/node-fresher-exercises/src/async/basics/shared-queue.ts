import { setTimeout as sleep } from 'node:timers/promises';

const queue = ['sữa', 'đường', 'đá'].entries();

async function worker(name: string): Promise<void> {
  for (const [index, item] of queue) {
    console.log(`${name} lấy việc ${index}: ${item}`);
    await sleep(10);
  }
}

await Promise.all([worker('An'), worker('Bình')]);
