import { setTimeout } from 'node:timers/promises';

let questions = 0;

/** Stands in for a slow query. */
async function askDatabase(): Promise<string> {
  questions++;
  await setTimeout(50);
  return 'Cà phê muối';
}

// #region together
let running: Promise<string> | undefined;

function askTogether(): Promise<string> {
  running ??= askDatabase().finally(() => (running = undefined));
  return running;
}
// #endregion together

// #region main
await Promise.all(Array.from({ length: 100 }, askDatabase));
console.log('Hỏi riêng:', questions);

questions = 0;
await Promise.all(Array.from({ length: 100 }, askTogether));
console.log('Đợi chung:', questions);
// #endregion main
