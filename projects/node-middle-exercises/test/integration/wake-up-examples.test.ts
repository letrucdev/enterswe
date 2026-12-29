import { Queue, Worker } from 'bullmq';
import { afterAll, beforeAll, beforeEach, expect, test, vi } from 'vitest';
import { BillReminders } from '../../src/examples/wake-up/bill-reminders.ts';
import { Oven } from '../../src/examples/wake-up/oven.ts';
import { addTwice } from '../../src/examples/wake-up/same-id.ts';
import { WakeUpModule } from '../../src/examples/wake-up/wake-up.module.ts';
import { type Cafe, startCafe } from '../support/cafe.ts';

let cafe: Cafe;
const log = vi.spyOn(console, 'log');
beforeAll(async () => {
  cafe = await startCafe({ imports: [WakeUpModule] });
});
beforeEach(() => log.mockClear());
afterAll(() => cafe?.app.close());

const connection = () => ({ url: process.env.REDIS_URL! });
const lines = () => log.mock.calls.flat() as string[];

test('a job runs after its delay', async () => {
  await cafe.app.get(BillReminders).remind(5, 1_000);
  await expect.poll(lines, { timeout: 5_000 }).toEqual(['bring-bill: bàn 5, sau 1 giây']);
});

test('a second job with the same id is ignored', async () => {
  const queue = new Queue('same-id', { connection: connection() });
  const delays = await addTwice(queue);
  console.log(delays);
  expect(delays).toEqual([60_000]);
  await queue.obliterate({ force: true });
  await queue.close();
});

test('a job that comes too early sends itself back', async () => {
  cafe.app.get(Oven).doneAt = Date.now() + 1_500;
  const queue = new Queue('oven', { connection: connection() });
  await queue.add('check', {}, { delay: 500 });
  await expect.poll(lines, { timeout: 5_000 }).toEqual(['Bánh chưa chín, lát nữa quay lại', 'Lấy bánh ra']);
  await queue.close();
});

test('from outside, a running job can neither be moved nor removed nor added again', async () => {
  const queue = new Queue('running', { connection: connection() });
  let finish = () => {};
  let runs = 0;
  const worker = new Worker(
    'running',
    async () => {
      runs++;
      await new Promise<void>((resolve) => (finish = resolve));
    },
    { connection: connection() },
  );
  const job = await queue.add('check', {}, { jobId: 'one', removeOnComplete: true });
  await expect.poll(() => runs, { timeout: 5_000 }).toBe(1);
  const errors = await Promise.allSettled([job.changeDelay(1_000), queue.remove('one'), job.remove()]);
  console.log(errors.map((result) => (result.status === 'rejected' ? String(result.reason) : result.value)));
  await expect(job.changeDelay(1_000)).rejects.toThrow();
  await expect(job.remove()).rejects.toThrow();
  await queue.add('check', {}, { jobId: 'one', delay: 1 });
  finish();
  await expect.poll(() => queue.getJobCounts('active', 'delayed', 'waiting')).toEqual({ active: 0, delayed: 0, waiting: 0 });
  expect(runs).toBe(1);
  await worker.close();
  await queue.close();
});
