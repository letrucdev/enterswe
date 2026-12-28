import { Injectable } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { SECOND_MS } from '../common/time.ts';
import { WakeUps } from './wake-ups.ts';

const SWEEP_EVERY_MS = 30 * SECOND_MS;

/** Every server sweeps. The row locks keep them apart, and there is rarely anything to find. */
@Injectable()
export class Sweeper {
  constructor(private readonly wakeUps: WakeUps) {}

  @Interval('sweep', SWEEP_EVERY_MS)
  sweep(): Promise<void> {
    return this.wakeUps.sweep();
  }
}
