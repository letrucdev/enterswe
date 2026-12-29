import { metrics } from '@opentelemetry/api';

const meter = metrics.getMeter('cafe-api');

// #region histogram
const brewTime = meter.createHistogram('brew.time', {
  unit: 's',
  advice: { explicitBucketBoundaries: [30, 60, 120] },
});

export function brewed(kind: 'COFFEE' | 'TEA', seconds: number): void {
  brewTime.record(seconds, { kind });
}
// #endregion histogram

// #region gauge
/** Asks for the number each time the metrics are sent. */
export function watchQueue(length: () => number): void {
  meter.createObservableGauge('queue.length').addCallback((result) => result.observe(length()));
}
// #endregion gauge

export function countPerOrder(orders: number): void {
  const counter = meter.createCounter('orders.wrong');
  for (let order = 1; order <= orders; order++) {
    counter.add(1, { order });
  }
}
