import { InjectQueue, Processor, WorkerHost } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { DelayedError, type Job, type Queue } from 'bullmq';
import { DataSource } from 'typeorm';

export const UNCLAIMED_QUEUE = 'unclaimed-orders';

interface HoldJob {
  orderId: number;
}

@Injectable()
export class UnclaimedOrders {
  constructor(
    @InjectQueue(UNCLAIMED_QUEUE) private readonly queue: Queue<HoldJob>,
    private readonly dataSource: DataSource,
  ) {}

  async ready(orderId: number, holdUntil: Date): Promise<void> {
    await this.dataSource.query(`UPDATE cafe_order SET status = 'READY', hold_until = $2 WHERE id = $1`, [orderId, holdUntil]);
    await this.queue.add('give-up', { orderId }, {
      jobId: `order-${orderId}`,
      delay: holdUntil.getTime() - Date.now(),
      attempts: 5,
      backoff: { type: 'exponential', delay: 500 },
      removeOnComplete: true,
      removeOnFail: true,
    });
  }

  /** Only the database changes. The job finds the new time when it wakes up. */
  async holdLonger(orderId: number, holdUntil: Date): Promise<void> {
    await this.dataSource.query(`UPDATE cafe_order SET hold_until = $2 WHERE id = $1 AND status = 'READY'`, [orderId, holdUntil]);
  }

  /** @returns when to come back. The condition sits in the UPDATE, so nobody can slip in between check and change. */
  async giveUp(orderId: number): Promise<Date | undefined> {
    await this.dataSource.query(
      `UPDATE cafe_order SET status = 'ABANDONED' WHERE id = $1 AND status = 'READY' AND hold_until <= now()`,
      [orderId],
    );
    const [waiting] = await this.dataSource.query<{ hold_until: Date }[]>(
      `SELECT hold_until FROM cafe_order WHERE id = $1 AND status = 'READY'`,
      [orderId],
    );
    return waiting?.hold_until;
  }
}

const MIN_PAUSE_MS = 100;

@Processor(UNCLAIMED_QUEUE)
export class UnclaimedOrdersProcessor extends WorkerHost {
  constructor(private readonly orders: UnclaimedOrders) {
    super();
  }

  async process(job: Job<HoldJob>, token?: string): Promise<void> {
    const later = await this.orders.giveUp(job.data.orderId);
    if (later) {
      await job.moveToDelayed(Math.max(later.getTime(), Date.now() + MIN_PAUSE_MS), token);
      throw new DelayedError();
    }
  }
}
