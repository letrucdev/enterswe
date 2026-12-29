import { setTimeout as sleep } from 'node:timers/promises';

async function ask(item: string): Promise<string> {
  await sleep(10);
  if (item === 'milk') throw new Error('out of milk');
  return `got ${item}`;
}

const results = await Promise.allSettled([ask('sugar'), ask('milk')]);
for (const result of results) {
  console.log(result.status, result.status === 'fulfilled' ? result.value : String(result.reason));
}
