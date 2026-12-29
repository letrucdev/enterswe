import { expect, inject, test } from 'vitest';
import { runExample } from '../../support/run-example.ts';

const run = (name: string) => runExample(name, { REDIS_URL: inject('redisUrl') });

// The lessons show exactly these lines. Both cache examples use the same key, so they run one after the other.
test('cache/expiry', async () => {
  const [menu, seconds, deleted] = await run('cache/expiry');
  expect([menu, deleted]).toEqual(['Cà phê muối', 'null']);
  expect(Number(seconds)).toBeGreaterThan(50);
});

test('cache/daily-menu', async () => {
  await expect(run('cache/daily-menu')).resolves.toEqual(['Hỏi database', 'Cà phê muối', 'Cà phê muối']);
});

// Two connections print here, so the order of the last lines can change.
test('scaling/pub-sub', async () => {
  const lines = await run('scaling/pub-sub');
  expect(lines[0]).toBe('Số nơi nhận: 0');
  expect(lines.slice(1).sort()).toEqual(['Nhận: Đơn 12 đã xong', 'Số nơi nhận: 1']);
});

test('scaling/relay', async () => {
  const lines = await run('scaling/relay');
  expect(lines.sort()).toEqual(['An nhận: Đơn 12 đã xong', 'Bình nhận: Đơn 12 đã xong']);
});
