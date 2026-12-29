import { setTimeout as sleep } from 'node:timers/promises';

async function ask(item: string): Promise<string> {
  await sleep(10);
  if (item === 'sữa') throw new Error('hết sữa');
  return `có ${item}`;
}

const results = await Promise.allSettled([ask('đường'), ask('sữa')]);
for (const result of results) {
  console.log(result.status, result.status === 'fulfilled' ? result.value : String(result.reason));
}
