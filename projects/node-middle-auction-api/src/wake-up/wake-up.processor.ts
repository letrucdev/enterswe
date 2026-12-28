import { Processor, WorkerHost } from '@nestjs/bullmq';
import { DelayedError, type Job } from 'bullmq';
import { WAKE_UP_QUEUE, type WakeUpJob, type WakeUpKind, WakeUps } from './wake-ups.ts';
import { queueTelemetry } from './queue-telemetry.ts';

const CONCURRENCY = 10;
/** Our clock can be ahead of the database. Without a pause, the job would come back at once, again and again. */
const MIN_PAUSE_MS = 100;

// #region processor
@Processor(WAKE_UP_QUEUE, { concurrency: CONCURRENCY, telemetry: queueTelemetry })
export class WakeUpProcessor extends WorkerHost {
  constructor(private readonly wakeUps: WakeUps) {
    super();
  }

  async process(job: Job<WakeUpJob, void, WakeUpKind>, token?: string): Promise<void> {
    const later = await this.wakeUps.run(job.name, job.data.id);
    if (later) {
      // The end has moved. The running job is the only one that can move itself without a race.
      await job.moveToDelayed(Math.max(later.getTime(), Date.now() + MIN_PAUSE_MS), token);
      throw new DelayedError();
    }
  }
}
// #endregion processor
