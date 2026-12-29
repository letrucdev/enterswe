import { setTimeout as sleep } from 'node:timers/promises';

async function serve(table: string, ms: number): Promise<void> {
  console.log(`${table}: hỏi database`);
  await sleep(ms); // Stands for a database query.
  console.log(`${table}: trả lời`);
}

await Promise.all([serve('Bàn A', 20), serve('Bàn B', 10)]);
