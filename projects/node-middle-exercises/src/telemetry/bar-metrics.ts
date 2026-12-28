import { Injectable, type OnModuleInit } from '@nestjs/common';
import { metrics } from '@opentelemetry/api';

export type DrinkKind = 'COFFEE' | 'TEA' | 'BLENDED';

/** Knows since when the oldest open order waits. */
export abstract class OpenOrders {
  abstract oldestSince(): Promise<Date | null>;
}

@Injectable()
export class BarMetrics implements OnModuleInit {
  private readonly meter = metrics.getMeter('cafe-api');
  private readonly wait = this.meter.createHistogram('order.wait', {
    unit: 's',
    description: 'Time from the payment to the finished drink',
    advice: { explicitBucketBoundaries: [60, 120, 180, 300, 600, 1200] },
  });

  constructor(private readonly open: OpenOrders) {}

  /** The histogram only knows finished orders. When the bar stands still, this one keeps growing. */
  onModuleInit(): void {
    this.meter
      .createObservableGauge('order.oldest_wait', { unit: 's', description: 'Age of the oldest open order' })
      .addCallback(async (result) => {
        const since = await this.open.oldestSince();
        result.observe(since ? (Date.now() - since.getTime()) / 1000 : 0);
      });
  }

  /** Three kinds, three series. An order number here would make one series per order. */
  finished(kind: DrinkKind, paidAt: Date, finishedAt: Date): void {
    this.wait.record((finishedAt.getTime() - paidAt.getTime()) / 1000, { kind });
  }
}
