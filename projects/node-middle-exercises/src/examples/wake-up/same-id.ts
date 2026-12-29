import type { Queue } from 'bullmq';

// #region same-id
/** Tries to move a reminder by adding it again. @returns the delays of the jobs in the queue */
export async function addTwice(queue: Queue): Promise<number[]> {
  await queue.add('bring-bill', { table: 5 }, { jobId: 'table-5', delay: 60_000 });
  await queue.add('bring-bill', { table: 5 }, { jobId: 'table-5', delay: 600_000 });
  const jobs = await queue.getDelayed();
  return jobs.map((job) => job.delay);
}
// #endregion same-id
