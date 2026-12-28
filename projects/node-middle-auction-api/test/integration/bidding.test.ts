import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { type AuctionHouse, HOUR, MINUTE, openAuctionHouse, SECOND, type User } from '../support/auction-house.ts';

let house: AuctionHouse;
beforeAll(async () => {
  house = await openAuctionHouse({ servers: 2 });
});
afterAll(() => house?.close());

/** Published and started, with people who may bid. */
async function start(howMany: number, changes = {}): Promise<{ id: number; people: User[]; seller: User }> {
  const seller = house.user();
  const { id } = await house.publish(seller, { startingPrice: 500_000, ...changes });
  const people = await house.bidders(id, howMany);
  house.clock.forward(2 * MINUTE);
  return { id, people, seller };
}

async function historyOf(id: number): Promise<{ amount: number; bidderNo: number }[]> {
  const items: { amount: number; bidderNo: number }[] = [];
  let cursor: string | undefined;
  do {
    const { body } = await house.call('get', `/auctions/${id}/bids`).query({ size: 50, cursor }).expect(200);
    items.push(...body.items);
    cursor = body.next ?? undefined;
  } while (cursor);
  return items.reverse();
}

describe('many at once', () => {
  test('AC-01: of 50 people who bid the same amount, one is accepted', async () => {
    const { id, people } = await start(51);
    const [first, ...others] = people;
    await house.bid(first!, id, 500_000);

    const answers = await Promise.all(others.map((person, i) => house.sendBid(person, id, 510_000, { server: i % 2 })));

    expect(answers.filter(({ status }) => status === 201)).toHaveLength(1);
    const refused = answers.filter(({ status }) => status !== 201);
    expect(refused.every(({ body }) => body.code === 'BID_TOO_LOW' && body.minimumNextBid === 520_000)).toBe(true);
    expect(await house.auction(id)).toMatchObject({ currentPrice: 510_000, bidCount: 2 });
  });

  test('AC-02: over two servers, every accepted bid is a step above the one before', async () => {
    const { id, people } = await start(40);
    const bids = Array.from({ length: 200 }, (_, i) => ({ person: people[i % 40]!, amount: 500_000 + (i % 97) * 7_000, i }));

    const answers = await Promise.all(bids.map(({ person, amount, i }) => house.sendBid(person, id, amount, { server: i % 2 })));

    expect(new Set(answers.map(({ status }) => status))).toEqual(new Set([201, 409]));
    const amounts = (await historyOf(id)).map(({ amount }) => amount);
    expect(amounts).toHaveLength(answers.filter(({ status }) => status === 201).length);
    amounts.slice(1).forEach((amount, i) => expect(amount - amounts[i]!).toBeGreaterThanOrEqual(10_000));
    expect((await house.auction(id)).currentPrice).toBe(amounts.at(-1));
  });

  test('AC-04: the same request sent ten times at once is one bid', async () => {
    const { id, people } = await start(1);
    const key = randomUUID();
    const answers = await Promise.all(
      Array.from({ length: 10 }, (_, i) => house.sendBid(people[0]!, id, 500_000, { key, server: i % 2 })),
    );
    answers.forEach(({ status, body }) => expect({ status, body }).toEqual({ status: 201, body: answers[0]!.body }));
    expect(await historyOf(id)).toHaveLength(1);
  });
});

describe('rules', () => {
  test('AC-03, AC-05: refuses who has no deposit, and the seller', async () => {
    const { id, seller } = await start(0);
    expect((await house.sendBid(house.user(), id, 500_000).expect(409)).body.code).toBe('DEPOSIT_REQUIRED');
    expect((await house.sendBid(seller, id, 500_000).expect(409)).body.code).toBe('OWN_AUCTION');
    expect((await house.auction(id)).currentPrice).toBeNull();
  });

  test('BR-09: refuses a bid before the start and at the end', async () => {
    const seller = house.user();
    const { id, endsAt } = await house.publish(seller);
    const [person] = await house.bidders(id, 1);
    expect((await house.sendBid(person!, id, 1_000_000).expect(409)).body.code).toBe('AUCTION_NOT_OPEN');
    house.clock.set(new Date(endsAt));
    expect((await house.sendBid(person!, id, 1_000_000).expect(409)).body.code).toBe('AUCTION_NOT_OPEN');
  });

  test('BR-12, BR-13: refuses an odd amount, a low one, and the highest bidder', async () => {
    const { id, people } = await start(2);
    await house.sendBid(people[0]!, id, 500_500).expect(400);
    await house.bid(people[0]!, id, 500_000);
    expect((await house.sendBid(people[0]!, id, 900_000).expect(409)).body.code).toBe('ALREADY_HIGHEST');
    expect((await house.sendBid(people[1]!, id, 509_000).expect(409)).body).toMatchObject({
      code: 'BID_TOO_LOW',
      minimumNextBid: 510_000,
    });
  });

  test('BR-14: needs a key, and refuses it for another amount or auction', async () => {
    const { id, people } = await start(1);
    const other = await house.publish(house.user());
    const key = randomUUID();
    await house.call('post', `/auctions/${id}/bids`, people[0]).send({ amount: 500_000 }).expect(400);
    await house.sendBid(people[0]!, id, 500_000, { key }).expect(201);
    const reused = await house.sendBid(people[0]!, id, 600_000, { key }).expect(422);
    expect(reused.body.code).toBe('IDEMPOTENCY_KEY_REUSED');
    await house.sendBid(people[0]!, other.id, 500_000, { key }).expect(422);
  });

  test('BR-14: a repeated bid gets the first answer, even after others went higher', async () => {
    const { id, people } = await start(2);
    const key = randomUUID();
    const first = await house.sendBid(people[0]!, id, 500_000, { key }).expect(201);
    await house.bid(people[1]!, id, 700_000);
    house.clock.forward(2 * HOUR);
    expect((await house.sendBid(people[0]!, id, 500_000, { key }).expect(201)).body).toEqual(first.body);
  });

  test('AC-08: a late bid moves the end and says so', async () => {
    const { id, people } = await start(1);
    const { endsAt } = await house.auction(id);
    const now = new Date(new Date(endsAt).getTime() - 30 * SECOND);
    house.clock.set(now);
    const result = await house.bid(people[0]!, id, 500_000);
    expect(result).toMatchObject({ extended: true, endsAt: new Date(now.getTime() + 2 * MINUTE).toISOString() });
    expect(await house.auction(id)).toMatchObject({ endsAt: result.endsAt, originalEndsAt: endsAt });
  });

  test('AC-06: refuses the eleventh bid within ten seconds, over both servers', async () => {
    const { id, people } = await start(1);
    const answers = [];
    for (let i = 0; i < 11; i++) {
      answers.push(await house.sendBid(people[0]!, id, 1_000, { server: i % 2 }));
    }
    expect(answers.slice(0, 10).map(({ status }) => status)).toEqual(Array(10).fill(400));
    expect(answers[10]!.body.code).toBe('TOO_MANY_REQUESTS');
    expect(answers[10]!.status).toBe(429);
    expect(Number(answers[10]!.headers['retry-after'])).toBeGreaterThan(0);
  });

  test('AC-07: the history and the auction name nobody', async () => {
    const { id, people, seller } = await start(1);
    await house.bid(people[0]!, id, 500_000);
    const texts = [
      JSON.stringify((await house.call('get', `/auctions/${id}/bids`)).body),
      JSON.stringify(await house.auction(id)),
    ];
    for (const text of texts) {
      expect(text).not.toContain(people[0]!.id);
      expect(text).not.toContain(seller.id);
    }
  });
});
