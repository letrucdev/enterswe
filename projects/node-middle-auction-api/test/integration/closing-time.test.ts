import { getQueueToken } from '@nestjs/bullmq';
import type { Queue } from 'bullmq';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { WAKE_UP_QUEUE, WakeUps } from '../../src/wake-up/wake-ups.ts';
import { type AuctionHouse, HOUR, openAuctionHouse, SECOND, type User } from '../support/auction-house.ts';

let house: AuctionHouse;
let queue: Queue;
beforeAll(async () => {
  house = await openAuctionHouse({ realTime: true });
  queue = house.app.get<Queue>(getQueueToken(WAKE_UP_QUEUE));
});
afterAll(() => house?.close());

const sleepUntil = (time: number) => new Promise((resolve) => setTimeout(resolve, time - Date.now()));

/** An auction lasts five minutes at least, so the test moves a running one close to its end. */
async function endingIn(ms: number): Promise<{ id: number; bidder: User; endsAt: Date }> {
  const { id } = await house.publish(house.user());
  const [bidder] = await house.bidders(id, 1);
  const endsAt = new Date(Date.now() + ms);
  await house.dataSource.query(
    'UPDATE auction SET starts_at = $2, ends_at = $3, original_ends_at = $3 WHERE id = $1',
    [id, new Date(endsAt.getTime() - HOUR), endsAt],
  );
  await queue.remove(`close-auction-${id}`);
  return { id, bidder: bidder!, endsAt };
}

const statusOf = async (id: number) => {
  const [row] = await house.dataSource.query<{ status: string }[]>('SELECT status FROM auction WHERE id = $1', [id]);
  return row!.status;
};

test('BullMQ closes an auction within a second after its end, not before', async () => {
  const { id, endsAt } = await endingIn(2 * SECOND);
  house.app.get(WakeUps).at('close-auction', id, endsAt);
  await sleepUntil(endsAt.getTime() - 100);
  expect(await statusOf(id)).toBe('PUBLISHED');
  await expect.poll(() => statusOf(id), { timeout: 5 * SECOND, interval: 20 }).toBe('UNSOLD');
  expect(Date.now() - endsAt.getTime()).toBeLessThan(SECOND);
});

test('the job follows an end that moved', async () => {
  const { id, bidder, endsAt } = await endingIn(1.5 * SECOND);
  house.app.get(WakeUps).at('close-auction', id, endsAt);
  const { endsAt: movedTo } = await house.bid(bidder, id, 1_000_000);
  await sleepUntil(endsAt.getTime() + SECOND);
  expect(await statusOf(id)).toBe('PUBLISHED');
  const job = await queue.getJob(`close-auction-${id}`);
  expect(await job!.getState()).toBe('delayed');
  // BullMQ sorts the delayed jobs by their time, with 12 more bits for the order within a millisecond.
  const score = Number(await house.redis.zscore(`bull:${WAKE_UP_QUEUE}:delayed`, job!.id!));
  expect(Math.floor(score / 0x1000)).toBe(new Date(movedTo).getTime());
});

// #region waited
test('a bid that waited for the lock until after the end is refused', async () => {
  const { id, bidder, endsAt } = await endingIn(1.5 * SECOND);
  const holder = house.dataSource.createQueryRunner();
  await holder.startTransaction();
  await holder.query('SELECT id FROM auction WHERE id = $1 FOR UPDATE', [id]);
  const bid = house.sendBid(bidder, id, 1_000_000).then((response) => response);
  // Its transaction starts before the end and gets the row after it.
  await expect
    .poll(async () => {
      const [row] = await house.dataSource.query<{ waiting: number }[]>(
        `SELECT count(*)::int AS waiting FROM pg_stat_activity WHERE wait_event_type = 'Lock'`,
      );
      return row!.waiting;
    })
    .toBeGreaterThan(0);
  expect(Date.now()).toBeLessThan(endsAt.getTime());
  await sleepUntil(endsAt.getTime() + 200);
  await holder.commitTransaction();
  await holder.release();
  const { status, body } = await bid;
  expect({ status, code: body.code }).toEqual({ status: 409, code: 'AUCTION_NOT_OPEN' });
});
// #endregion waited

test('AC-12: Redis loses everything, the sweep still closes', async () => {
  const { id, endsAt } = await endingIn(SECOND);
  house.app.get(WakeUps).at('close-auction', id, endsAt);
  await expect.poll(() => queue.getJob(`close-auction-${id}`)).toBeDefined();
  await house.redis.flushall();
  await sleepUntil(endsAt.getTime() + 700);
  expect(await statusOf(id)).toBe('PUBLISHED');
  await house.sweep();
  expect(await statusOf(id)).toBe('UNSOLD');
});

test('AC-10: a bid and the closing at the last moment never both win', { timeout: 60 * SECOND }, async () => {
  const outcomes = { extended: 0, closed: 0 };
  for (let round = 0; round < 5; round++) {
    const auctions = await Promise.all(Array.from({ length: 10 }, () => endingIn(1.5 * SECOND)));
    await Promise.all(
      auctions.map(async ({ id, bidder, endsAt }, i) => {
        // From 20 ms before the end to 7 ms after it. The closing knocks all the time.
        const bid = sleepUntil(endsAt.getTime() - 20 + i * 3).then(() => house.sendBid(bidder, id, 1_000_000));
        const closing = sleepUntil(endsAt.getTime() - 10).then(async () => {
          for (let knock = 0; knock < 20; knock++) {
            await house.app.get(WakeUps).run('close-auction', id);
          }
        });
        const [{ status, body }] = await Promise.all([bid, closing]);
        if (status === 201) {
          outcomes.extended++;
          expect(body.extended).toBe(true);
          expect(await statusOf(id)).toBe('PUBLISHED');
        } else {
          outcomes.closed++;
          expect(body.code).toBe('AUCTION_NOT_OPEN');
          await expect.poll(async () => (await house.sweep(), statusOf(id))).toBe('UNSOLD');
        }
      }),
    );
  }
  expect(outcomes.extended).toBeGreaterThan(0);
  expect(outcomes.closed).toBeGreaterThan(0);
});
