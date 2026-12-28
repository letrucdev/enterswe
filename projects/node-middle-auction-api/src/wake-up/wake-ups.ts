import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import type { Queue } from 'bullmq';

export const WAKE_UP_QUEUE = 'wake-up';

export type WakeUpKind = 'close-auction' | 'expire-offer' | 'send-refund';

export interface WakeUpJob {
  id: number;
}

/** What to do when the time has come. The database decides whether it really has. */
export interface WakeUpHandler {
  /** @returns when to come back, or nothing when the work is done. Runs more than once, also at the same time. */
  wake(id: number): Promise<Date | undefined>;
  /** Work whose time has passed, for the sweep. */
  findOverdue(): Promise<number[]>;
}

/** The most the sweep takes at once per kind. The rest follows with the next one. */
export const SWEEP_LIMIT = 100;

const ATTEMPTS = 5;
const FIRST_RETRY_MS = 500;

@Injectable()
export class WakeUps {
  private readonly logger = new Logger(WakeUps.name);
  private readonly handlers = new Map<WakeUpKind, WakeUpHandler>();
  private readonly sweeping = new Set<WakeUpKind>();

  constructor(@InjectQueue(WAKE_UP_QUEUE) private readonly queue: Queue<WakeUpJob>) {}

  /** The modules that own the work register themselves, so this one depends on none of them. */
  register(kind: WakeUpKind, handler: WakeUpHandler): void {
    this.handlers.set(kind, handler);
  }

  // #region at
  /**
   * Does not wait and does not fail. While Redis is away the call would hang, and the request behind it has already
   * committed its work. The sweep finds what was never scheduled.
   */
  at(kind: WakeUpKind, id: number, when: Date): void {
    this.queue
      .add(kind, { id }, {
        jobId: `${kind}-${id}`,
        delay: Math.max(0, when.getTime() - Date.now()),
        attempts: ATTEMPTS,
        backoff: { type: 'exponential', delay: FIRST_RETRY_MS },
        removeOnComplete: true,
        removeOnFail: true,
      })
      .catch((error: Error) => this.logger.warn(`${kind} ${id} was not scheduled: ${error.message}`));
  }
  // #endregion at

  run(kind: WakeUpKind, id: number): Promise<Date | undefined> {
    const handler = this.handlers.get(kind);
    if (!handler) {
      throw new Error(`Nobody handles ${kind}`);
    }
    return handler.wake(id);
  }

  // #region sweep
  /** Each kind by itself: a slow payment gateway must not hold up the closing of auctions. */
  async sweep(): Promise<void> {
    await Promise.all([...this.handlers].map(([kind, handler]) => this.sweepKind(kind, handler)));
  }

  private async sweepKind(kind: WakeUpKind, handler: WakeUpHandler): Promise<void> {
    if (this.sweeping.has(kind)) {
      return;
    }
    this.sweeping.add(kind);
    try {
      for (const id of await handler.findOverdue()) {
        await handler.wake(id).catch((error: unknown) => this.report(`${kind} ${id} failed`, error));
      }
    } catch (error) {
      this.report(`Sweep of ${kind} failed`, error);
    } finally {
      this.sweeping.delete(kind);
    }
  }
  // #endregion sweep

  private report(message: string, error: unknown): void {
    this.logger.error(message, error instanceof Error ? error.stack : undefined);
  }
}
