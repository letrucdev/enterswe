import { metrics } from '@opentelemetry/api';
import { AggregationTemporality, InMemoryMetricExporter, MeterProvider, PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics';
import { afterAll, expect, test } from 'vitest';

const exporter = new InMemoryMetricExporter(AggregationTemporality.CUMULATIVE);
const provider = new MeterProvider({ readers: [new PeriodicExportingMetricReader({ exporter })] });
metrics.setGlobalMeterProvider(provider);
afterAll(() => provider.shutdown());

const { brewed, countPerOrder, watchQueue } = await import('../../src/examples/metrics/brewing.ts');

async function read(name: string) {
  exporter.reset();
  await provider.forceFlush();
  const all = exporter.getMetrics().flatMap(({ scopeMetrics }) => scopeMetrics.flatMap((scope) => scope.metrics));
  return all.find(({ descriptor }) => descriptor.name === name)!.dataPoints;
}

test('a histogram counts per bucket and per kind', async () => {
  [25, 40, 50, 200].forEach((seconds) => brewed('COFFEE', seconds));
  brewed('TEA', 100);
  const points = await read('brew.time');
  const counts = points.map(({ attributes, value }) => [attributes.kind, (value as { buckets: { counts: number[] } }).buckets.counts]);
  console.log(counts);
  expect(counts).toEqual([
    ['COFFEE', [1, 2, 0, 1]],
    ['TEA', [0, 0, 1, 0]],
  ]);
});

test('a gauge shows the number of the moment', async () => {
  let waiting = 3;
  watchQueue(() => waiting);
  const before = (await read('queue.length'))[0]!.value;
  waiting = 0;
  const after = (await read('queue.length'))[0]!.value;
  console.log(before, after);
  expect([before, after]).toEqual([3, 0]);
});

test('an order number as attribute makes one series per order, up to the limit of the SDK', async () => {
  countPerOrder(3_000);
  const points = await read('orders.wrong');
  const overflow = points.find(({ attributes }) => attributes['otel.metric.overflow']);
  console.log(`${points.length} series, the last one holds ${overflow?.value as number} orders`);
  expect(points.length).toBe(2_000);
  expect(overflow?.value).toBe(1_001);
});
