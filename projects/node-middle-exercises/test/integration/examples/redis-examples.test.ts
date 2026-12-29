import { expect, inject, test } from 'vitest';
import { runExample } from '../../support/run-example.ts';

const run = (name: string) => runExample(name, { REDIS_URL: inject('redisUrl') });

// The lessons show exactly these lines. Both cache examples use the same key, so they run one after the other.
test('cache/expiry', async () => {
  const [menu, seconds, deleted] = await run('cache/expiry');
  expect([menu, deleted]).toEqual(['Salt coffee', 'null']);
  expect(Number(seconds)).toBeGreaterThan(50);
});

test('cache/daily-menu', async () => {
  await expect(run('cache/daily-menu')).resolves.toEqual(['Asking the database', 'Salt coffee', 'Salt coffee']);
});

// Two connections print here, so the order of the last lines can change.
test('scaling/pub-sub', async () => {
  const lines = await run('scaling/pub-sub');
  expect(lines[0]).toBe('Receivers: 0');
  expect(lines.slice(1).sort()).toEqual(['Received: Order 12 is ready', 'Receivers: 1']);
});

test('scaling/relay', async () => {
  const lines = await run('scaling/relay');
  expect(lines.sort()).toEqual(['An received: Order 12 is ready', 'Binh received: Order 12 is ready']);
});
