import { Piscina } from 'piscina';
import type { Statement, Visit } from './statement.task.ts';

export class TooBusyError extends Error {
  constructor() {
    super('Too many statements are waiting, try again later');
  }
}

export interface StatementOptions {
  threads: number;
  /** How many statements may wait for a thread, at least 1. */
  waiting: number;
  timeoutMs: number;
  /** Only tests replace the task. */
  task?: URL;
}

const TASK = new URL('statement.task.ts', import.meta.url);

/** Creates statements in worker threads, so that the event loop stays free. */
export class Statements {
  private readonly pool: Piscina<{ memberId: number; visits: Visit[] }, Statement>;
  private readonly timeoutMs: number;

  constructor({ threads, waiting, timeoutMs, task = TASK }: StatementOptions) {
    this.pool = new Piscina({ filename: task.href, minThreads: threads, maxThreads: threads, maxQueue: waiting });
    this.timeoutMs = timeoutMs;
  }

  async create(memberId: number, visits: Visit[]): Promise<Statement> {
    // Checked here, because the error of a full queue is only recognizable by its message.
    if (this.pool.queueSize >= this.pool.options.maxQueue) throw new TooBusyError();
    return this.pool.run({ memberId, visits }, { signal: AbortSignal.timeout(this.timeoutMs) });
  }

  /** Waits for the statements that are running or waiting. */
  close(): Promise<void> {
    return this.pool.close();
  }
}
