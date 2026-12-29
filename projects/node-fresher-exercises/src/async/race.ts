import { setTimeout as sleep } from 'node:timers/promises';

// #region race
let cupsLeft = 1;

async function sellLastCup(customer: string): Promise<void> {
  if (cupsLeft > 0) {
    await sleep(10); // Stands for a database call.
    cupsLeft -= 1;
    console.log(`${customer} gets a cup, ${cupsLeft} left`);
  } else {
    console.log(`${customer} is too late`);
  }
}

await Promise.all([sellLastCup('An'), sellLastCup('Binh')]);
// #endregion race
