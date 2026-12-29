import { setTimeout as sleep } from 'node:timers/promises';

async function make(drink, ms) {
  console.log('bắt đầu', drink);
  await sleep(ms);
  console.log('xong', drink);
  return drink;
}

console.log(await Promise.all([make('Trà đào', 100), make('Đen đá', 20)]));
