import { Injectable } from '@nestjs/common';
import { metrics } from '@opentelemetry/api';
import { SECOND_MS } from '../common/time.ts';

/** Shows at once when the wake-ups stop working: the sweep still closes auctions, but seconds late. */
@Injectable()
export class CloseMetrics {
  private readonly delay = metrics.getMeter('auction-api').createHistogram('auction.close.delay', {
    unit: 's',
    description: 'Time between the end of an auction and its closing',
    advice: { explicitBucketBoundaries: [0.05, 0.1, 0.25, 0.5, 1, 5, 15, 30, 60] },
  });

  closed(delayMs: number): void {
    this.delay.record(delayMs / SECOND_MS);
  }
}
