import { Queue, Worker } from 'bullmq';
import { afterAll, beforeAll, beforeEach, expect, test, vi } from 'vitest';
import { BillReminders } from '../../src/examples/wake-up/bill-reminders.ts';
import { Oven } from '../../src/examples/wake-up/oven.ts';
import { Receipts } from '../../src/examples/wake-up/receipts.ts';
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
  await expect.poll(lines, { timeout: 5_000 }).toEqual(['bring-bill: table 5, after 1 s']);
});

test('a job that fails is tried again, after a longer pause each time', async () => {
  await cafe.app.get(Receipts).print(5);
  const started = Date.now();
  await expect
    .poll(lines, { timeout: 5_000 })
    .toEqual(['attempt 1: out of paper', 'attempt 2: out of paper', 'attempt 3: printed the receipt of table 5']);
  // 500 ms, then 1,000 ms.
  expect(Date.now() - started).toBeGreaterThanOrEqual(1_400);
});

test('without attempts, a failed job stays failed and keeps its id', async () => {
  const queue = new Queue('once', { connection: connection() });
  let runs = 0;
  const fail = () => {
    runs++;
    return Promise.reject(new Error('broken'));
  };
  const worker = new Worker('once', fail, { connection: connection() });
  await queue.add('print', {}, { jobId: 'one' });
  await expect.poll(() => queue.getJobCounts('failed'), { timeout: 5_000 }).toEqual({ failed: 1 });
  await queue.add('print', {}, { jobId: 'one' });
  await expect(queue.getJobCounts('waiting', 'active', 'failed')).resolves.toEqual({ waiting: 0, active: 0, failed: 1 });
  expect(runs).toBe(1);
  await worker.close();
  await queue.close();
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
  await expect.poll(lines, { timeout: 5_000 }).toEqual(['The cake is not baked yet, coming back later', 'Taking the cake out']);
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
