import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { DelayedError, type Job } from 'bullmq';

@Injectable()
export class Oven {
  doneAt = 0;
}

// #region oven
@Processor('oven')
export class OvenWorker extends WorkerHost {
  constructor(private readonly oven: Oven) {
    super();
  }

  async process(job: Job, token?: string): Promise<void> {
    if (Date.now() < this.oven.doneAt) {
      console.log('The cake is not baked yet, coming back later');
      await job.moveToDelayed(this.oven.doneAt, token);
      throw new DelayedError();
    }
    console.log('Taking the cake out');
  }
}
// #endregion oven
