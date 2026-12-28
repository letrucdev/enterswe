import { afterAll, beforeAll, expect, test } from 'vitest';
import {
  type AuctionHouse,
  MINUTE,
  openAuctionHouse,
  SECOND,
  startService,
  stopService,
} from '../support/auction-house.ts';

let house: AuctionHouse;
beforeAll(async () => {
  house = await openAuctionHouse({ servers: 2 });
});
afterAll(() => house?.close());

async function start(howMany: number) {
  const { id } = await house.publish(house.user());
  const people = await house.bidders(id, howMany);
  house.clock.forward(2 * MINUTE);
  return { id, people };
}

test('AC-26: without Redis, auctions are shown, bids accepted and limited, and auctions closed', { timeout: 90 * SECOND }, async () => {
  const { id, people } = await start(2);
  const watcher = await house.watch(house.user(), id);
  await stopService('redis');
  try {
    const started = Date.now();
    await house.bid(people[0]!, id, 1_000_000);
    await house.bid(people[1]!, id, 1_100_000);
    expect(await house.auction(id)).toMatchObject({ currentPrice: 1_100_000 });
    expect(Date.now() - started).toBeLessThan(3 * SECOND);
    await house.sendBid(people[0]!, id, 1_200_000, { server: 1 }).expect(201);
    const spam = await Promise.all(Array.from({ length: 11 }, () => house.sendBid(people[1]!, id, 1_000)));
    expect(spam.filter(({ status }) => status === 429).length).toBeGreaterThan(0);

    const other = await start(1);
    house.clock.forward(120 * MINUTE);
    await house.sweep();
    expect((await house.auction(other.id)).status).toBe('UNSOLD');
  } finally {
    await startService('redis');
  }
  expect(watcher.socket.connected).toBe(true);
  // The connections come back one after the other. Until then a message may be lost, so more than one is sent.
  const next = await start(2);
  const watchers = [await house.watch(house.user(), next.id, 0), await house.watch(house.user(), next.id, 1)];
  let bids = 0;
  const bidAgain = async () => {
    await house.bid(next.people[bids % 2]!, next.id, 1_000_000 + bids++ * 10_000);
    return watchers.every(({ received }) => received.some(({ bidCount }) => bidCount > 0));
  };
  await expect.poll(bidAgain, { timeout: 30 * SECOND, interval: 1_500 }).toBe(true);
});

test('a server that starts without Kafka takes bids and catches up later', { timeout: 120 * SECOND }, async () => {
  await stopService('kafka');
  let late: AuctionHouse | undefined;
  try {
    late = await openAuctionHouse({ waitForKafka: false });
    const { id } = await late.publish(late.user());
    const [a, b] = await late.bidders(id, 2);
    late.clock.forward(2 * MINUTE);
    await late.bid(a!, id, 1_000_000);
    await late.bid(b!, id, 1_010_000);
    await startService('kafka');
    await expect.poll(() => late!.notices(a!), { timeout: 80 * SECOND, interval: 500 }).toEqual(['OUTBID']);
  } finally {
    await startService('kafka');
    await late?.close();
  }
});

test('AC-27: without Kafka, bids are accepted. The notices follow once it is back, each one once', { timeout: 120 * SECOND }, async () => {
  const { id, people } = await start(2);
  const [a, b] = people as [(typeof people)[0], (typeof people)[0]];
  await stopService('kafka');
  try {
    for (let step = 0; step < 6; step++) {
      await house.bid(step % 2 === 0 ? a : b, id, 1_000_000 + step * 10_000);
    }
    expect(await house.auction(id)).toMatchObject({ bidCount: 6 });
    expect(await house.outboxPending()).toBeGreaterThanOrEqual(5);
    expect(await house.notices(a)).toEqual([]);
  } finally {
    await startService('kafka');
  }
  await expect.poll(() => house.notices(a), { timeout: 80 * SECOND, interval: 500 }).toEqual(Array(3).fill('OUTBID'));
  await expect.poll(() => house.notices(b), { timeout: 10 * SECOND }).toEqual(Array(2).fill('OUTBID'));
  await expect.poll(() => house.outboxPending(), { timeout: 10 * SECOND }).toBe(0);
});
