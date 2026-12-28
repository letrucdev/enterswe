import { randomInt } from 'node:crypto';
import { afterAll, beforeAll, expect, test, vi } from 'vitest';
import { OpeningHours } from '../../src/opening-hours/opening-hours.ts';
import { CacheRedis, RedisModule } from '../../src/redis/redis.module.ts';
import { type Cafe, startCafe } from '../support/cafe.ts';

let cafe: Cafe;
let hours: OpeningHours;
let redis: CacheRedis;
beforeAll(async () => {
  cafe = await startCafe({ imports: [RedisModule], providers: [OpeningHours] });
  hours = cafe.app.get(OpeningHours);
  redis = cafe.app.get(CacheRedis);
  await vi.waitFor(() => expect(redis.status).toBe('ready'));
});
afterAll(() => cafe?.app.close());

const newBranch = () => randomInt(1, 1_000_000_000);

test('the second question does not reach the database', async () => {
  const branch = newBranch();
  await hours.change(branch, { opens: '07:00', closes: '22:00' });
  await hours.find(branch);
  const query = vi.spyOn(cafe.dataSource, 'query');
  await expect(hours.find(branch)).resolves.toEqual({ opens: '07:00:00', closes: '22:00:00' });
  expect(query).not.toHaveBeenCalled();
  query.mockRestore();
});

test('an unknown branch is remembered too, but only for a short time', async () => {
  const branch = newBranch();
  await expect(hours.find(branch)).resolves.toBeNull();
  const query = vi.spyOn(cafe.dataSource, 'query');
  await expect(hours.find(branch)).resolves.toBeNull();
  expect(query).not.toHaveBeenCalled();
  query.mockRestore();
  const seconds = await redis.ttl(`opening-hours:${branch}`);
  expect(seconds).toBeGreaterThan(0);
  expect(seconds).toBeLessThanOrEqual(30);
});

test('new hours show at once', async () => {
  const branch = newBranch();
  await hours.find(branch);
  await hours.change(branch, { opens: '08:00', closes: '20:00' });
  await expect(hours.find(branch)).resolves.toEqual({ opens: '08:00:00', closes: '20:00:00' });
});

test('without Redis, the database answers', async () => {
  const branch = newBranch();
  await hours.change(branch, { opens: '07:00', closes: '22:00' });
  redis.disconnect();
  await expect(hours.find(branch)).resolves.toEqual({ opens: '07:00:00', closes: '22:00:00' });
  await redis.connect();
});
