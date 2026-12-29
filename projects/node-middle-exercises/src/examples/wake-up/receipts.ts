import { InjectQueue, Processor, WorkerHost } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import type { Job, Queue } from 'bullmq';

// #region queue
@Injectable()
export class Receipts {
  constructor(@InjectQueue('receipts') private readonly queue: Queue<{ table: number }>) {}

  async print(table: number): Promise<void> {
    await this.queue.add('print', { table }, { attempts: 3, backoff: { type: 'exponential', delay: 500 } });
  }
}
// #endregion queue

// #region worker
/** The printer works again after two failures. */
@Processor('receipts')
export class ReceiptPrinter extends WorkerHost {
  process(job: Job<{ table: number }>): Promise<void> {
    if (job.attemptsMade < 2) {
      console.log(`attempt ${job.attemptsMade + 1}: out of paper`);
      return Promise.reject(new Error('out of paper'));
    }
    console.log(`attempt ${job.attemptsMade + 1}: printed the receipt of table ${job.data.table}`);
    return Promise.resolve();
  }
}
// #endregion worker
