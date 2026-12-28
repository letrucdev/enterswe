import { metrics } from '@opentelemetry/api';
import { AggregationTemporality, InMemoryMetricExporter, MeterProvider, PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics';
import { afterAll, expect, test } from 'vitest';
import { BarMetrics, OpenOrders } from '../../src/telemetry/bar-metrics.ts';

const exporter = new InMemoryMetricExporter(AggregationTemporality.CUMULATIVE);
const provider = new MeterProvider({ readers: [new PeriodicExportingMetricReader({ exporter })] });
metrics.setGlobalMeterProvider(provider);
afterAll(() => provider.shutdown());

class FixedOpenOrders extends OpenOrders {
  since: Date | null = null;
  oldestSince(): Promise<Date | null> {
    return Promise.resolve(this.since);
  }
}

const open = new FixedOpenOrders();
const bar = new BarMetrics(open);
bar.onModuleInit();

async function read(name: string) {
  exporter.reset();
  await provider.forceFlush();
  const all = exporter.getMetrics().flatMap(({ scopeMetrics }) => scopeMetrics.flatMap((scope) => scope.metrics));
  return all.find(({ descriptor }) => descriptor.name === name)!.dataPoints;
}

const paidAt = new Date('2026-12-20T08:00:00Z');
const after = (seconds: number) => new Date(paidAt.getTime() + seconds * 1000);

test('a hundred orders of two kinds make two series', async () => {
  for (let n = 1; n <= 100; n++) {
    bar.finished(n % 2 ? 'COFFEE' : 'TEA', paidAt, after(n));
  }
  const points = await read('order.wait');
  expect(points.map(({ attributes }) => attributes)).toEqual([{ kind: 'COFFEE' }, { kind: 'TEA' }]);
  expect(points[0]!.value).toMatchObject({ count: 50, sum: 2500 });
});

test('the oldest order keeps ageing while nothing gets finished', async () => {
  expect((await read('order.oldest_wait'))[0]!.value).toBe(0);
  open.since = new Date(Date.now() - 90_000);
  const age = (await read('order.oldest_wait'))[0]!.value as number;
  expect(age).toBeGreaterThanOrEqual(90);
  expect(age).toBeLessThan(100);
});
