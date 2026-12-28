import { randomUUID } from 'node:crypto';
import type { Socket } from 'socket.io-client';
import { afterAll, beforeAll, expect, test } from 'vitest';
import type { AuctionState } from '../../src/messaging/auction-event.ts';
import { NoticeService } from '../../src/notice/notice.service.ts';
import { type AuctionHouse, MINUTE, openAuctionHouse, SECOND } from '../support/auction-house.ts';

let house: AuctionHouse;
beforeAll(async () => {
  house = await openAuctionHouse({ servers: 2 });
});
afterAll(() => house?.close());

const gone = (socket: Socket) => new Promise<string>((resolve) => socket.once('disconnect', resolve));
const pricesOf = (states: AuctionState[]) => states.flatMap(({ currentPrice }) => currentPrice ?? []);

async function start(howMany: number) {
  const { id } = await house.publish(house.user());
  const people = await house.bidders(id, howMany);
  house.clock.forward(2 * MINUTE);
  return { id, people };
}

test('AC-22: a bid at one server reaches the watchers of both', async () => {
  const { id, people } = await start(2);
  const other = await start(1);
  const a = await house.watch(house.user(), id, 0);
  const b = await house.watch(house.user(), id, 1);
  const elsewhere = await house.watch(house.user(), other.id, 1);
  await house.sendBid(people[0]!, id, 1_000_000, { server: 1 }).expect(201);
  await house.sendBid(people[1]!, id, 1_500_000, { server: 1 }).expect(201);
  for (const { received } of [a, b]) {
    await expect.poll(() => pricesOf(received), { timeout: 10 * SECOND }).toEqual([1_000_000, 1_500_000]);
  }
  expect(a.received.at(-1)).toMatchObject({ auctionId: id, bidCount: 2, minimumNextBid: 1_510_000 });
  expect(pricesOf(elsewhere.received)).toEqual([]);
});

test('a notice reaches the one person it is for', async () => {
  const { id, people } = await start(2);
  const types: string[] = [];
  const socket = house.connect(people[0]!.token, 1);
  socket.on('notice', ({ type }: { type: string }) => types.push(type));
  const stranger: string[] = [];
  house.connect(house.user().token).on('notice', ({ type }: { type: string }) => stranger.push(type));
  await expect.poll(() => socket.connected).toBe(true);
  await house.bid(people[0]!, id, 1_000_000);
  await house.bid(people[1]!, id, 1_010_000);
  await expect.poll(() => types, { timeout: 10 * SECOND }).toEqual(['OUTBID']);
  expect(stranger).toEqual([]);
});

test.each([
  ['no token', () => undefined],
  ['a made-up token', () => 'abc'],
  ['a token for another application', () => house.user({ audience: 'other-app' }).token],
])('AC-23: a connection with %s is closed', async (_name, token) => {
  await expect(gone(house.connect(token()))).resolves.toBe('io server disconnect');
});

test('AC-24: a connection ends when its token does', async () => {
  const socket = house.connect(house.user({ lifetimeSeconds: 3 }).token);
  await expect.poll(() => socket.connected).toBe(true);
  const started = Date.now();
  await expect(gone(socket)).resolves.toBe('io server disconnect');
  expect(Date.now() - started).toBeGreaterThan(SECOND);
});

test('AC-25: whoever comes back sees the current price at once', async () => {
  const { id, people } = await start(2);
  const watcher = house.user();
  (await house.watch(watcher, id)).socket.disconnect();
  await house.bid(people[0]!, id, 1_000_000);
  await house.bid(people[1]!, id, 1_100_000);
  await house.bid(people[0]!, id, 1_200_000);
  expect((await house.watch(watcher, id)).first).toMatchObject({ currentPrice: 1_200_000, bidCount: 3 });
});

test('watch answers with a code for a bad id, a draft and too many auctions', async () => {
  const socket = house.connect(house.user().token);
  const ask = (auctionId: unknown) => socket.timeout(5 * SECOND).emitWithAck('watch', { auctionId });
  await expect(ask('x')).resolves.toEqual({ ok: false, code: 'VALIDATION_FAILED' });
  const { id: draft } = await house.draft(house.user());
  await expect(ask(draft)).resolves.toEqual({ ok: false, code: 'AUCTION_NOT_FOUND' });
  const seller = house.user();
  const ids: number[] = [];
  for (let count = 0; count < 21; count++) {
    ids.push((await house.publish(seller)).id);
  }
  for (const id of ids.slice(0, 20)) {
    await expect(ask(id)).resolves.toMatchObject({ ok: true });
  }
  await expect(ask(ids[20])).resolves.toEqual({ ok: false, code: 'WATCH_LIMIT_REACHED' });
  await socket.emitWithAck('unwatch', { auctionId: ids[0] });
  await expect(ask(ids[20])).resolves.toMatchObject({ ok: true });
});

test('unwatch stops the messages', async () => {
  const { id, people } = await start(1);
  const a = await house.watch(house.user(), id);
  const b = await house.watch(house.user(), id);
  await a.socket.emitWithAck('unwatch', { auctionId: id });
  await house.bid(people[0]!, id, 1_000_000);
  await expect.poll(() => pricesOf(b.received), { timeout: 10 * SECOND }).toEqual([1_000_000]);
  expect(pricesOf(a.received)).toEqual([]);
});

test('BR-32: a message delivered twice makes one notice', async () => {
  const { id } = await start(0);
  const person = house.user();
  const message = {
    id: randomUUID(),
    payload: { type: 'BidOvertaken' as const, auctionId: id, bidderId: person.id },
  };
  await Promise.all(house.servers.map((server) => server.get(NoticeService).record(message)));
  await house.app.get(NoticeService).record(message);
  expect(await house.notices(person)).toEqual(['OUTBID']);
});
