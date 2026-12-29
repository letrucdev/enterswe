import { InjectQueue, Processor, WorkerHost } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import type { Job, Queue } from 'bullmq';

// #region queue
@Injectable()
export class BillReminders {
  constructor(@InjectQueue('bills') private readonly queue: Queue<{ table: number }>) {}

  async remind(table: number, delayMs: number): Promise<void> {
    await this.queue.add('bring-bill', { table }, { delay: delayMs });
  }
}
// #endregion queue

// #region worker
@Processor('bills')
export class BillWorker extends WorkerHost {
  process(job: Job<{ table: number }>): Promise<void> {
    const waited = Math.round((Date.now() - job.timestamp) / 1000);
    console.log(`${job.name}: table ${job.data.table}, after ${waited} s`);
    return Promise.resolve();
  }
}
// #endregion worker
