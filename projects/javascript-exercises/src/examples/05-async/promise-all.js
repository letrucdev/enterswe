import { setTimeout as sleep } from 'node:timers/promises';

async function make(drink, ms) {
  console.log('start', drink);
  await sleep(ms);
  console.log('done', drink);
  return drink;
}

console.log(await Promise.all([make('Peach tea', 100), make('Iced black coffee', 20)]));
