import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest';
import { WakeUps } from '../../src/wake-up/wake-ups.ts';
import { type AuctionHouse, HOUR, MINUTE, openAuctionHouse, type User } from '../support/auction-house.ts';

let house: AuctionHouse;
beforeAll(async () => {
  house = await openAuctionHouse({ servers: 2 });
});
beforeEach(() => {
  house.gateway.failing = false;
  house.gateway.losingAnswers = false;
  house.gateway.refunds.clear();
  house.gateway.refundAttempts = 0;
});
afterAll(() => house?.close());

interface Sale {
  id: number;
  seller: User;
  /** In the order of their highest bid, the winner first. */
  winner: User;
  runnerUp: User;
  third: User;
  fourth: User;
}

/** AC-13: four people bid, the best one 3,000,000. The runner-up offered 2,500,000. */
async function endedAuction(): Promise<Sale> {
  const seller = house.user();
  const { id } = await house.publish(seller, { startingPrice: 1_000_000 });
  const [winner, runnerUp, third, fourth] = (await house.bidders(id, 4)) as [User, User, User, User];
  house.clock.forward(2 * MINUTE);
  await house.bid(fourth, id, 1_000_000);
  await house.bid(third, id, 1_100_000);
  await house.bid(winner, id, 1_200_000);
  await house.bid(runnerUp, id, 2_500_000);
  await house.bid(winner, id, 3_000_000);
  house.clock.forward(HOUR);
  return { id, seller, winner, runnerUp, third, fourth };
}

async function closedAuction(): Promise<Sale> {
  const sale = await endedAuction();
  await house.sweep();
  return sale;
}

const credits = async (seller: User) =>
  ((await house.call('get', '/seller-credits', seller)).body.items as { reason: string; amount: number }[]).map(
    ({ reason, amount }) => `${reason} ${amount}`,
  );

const refundsOf = async (person: User) =>
  ((await house.call('get', '/refunds', person)).body.items as { reason: string; status: string; amount: number }[]).map(
    ({ reason, status, amount }) => `${reason} ${status} ${amount}`,
  );

const RETURNED = 'DEPOSIT_RETURNED SUCCEEDED 100000';
const PAST_OFFER = 24 * HOUR + 5 * MINUTE;

describe('deposits', () => {
  test('BR-06: asking twice returns the same deposit and link, a paid one is refused', async () => {
    const { id } = await house.publish(house.user());
    const bidder = house.user();
    const ask = () => house.call('post', `/auctions/${id}/deposit`, bidder);
    const [first, second] = await Promise.all([ask(), ask()]);
    expect(first.body).toEqual(second.body);
    expect(first.body.deposit).toMatchObject({ status: 'PENDING', amount: 100_000, bidderNo: null });
    await house.pay('DEPOSIT', first.body.deposit.id);
    expect((await ask().expect(409)).body.code).toBe('DEPOSIT_ALREADY_PAID');
    expect((await house.call('get', `/auctions/${id}/deposit`, bidder)).body).toMatchObject({ status: 'HELD', bidderNo: 1 });
  });

  test('BR-07: not for the seller, not after the end', async () => {
    const seller = house.user();
    const { id, endsAt } = await house.publish(seller);
    expect((await house.call('post', `/auctions/${id}/deposit`, seller).expect(409)).body.code).toBe('OWN_AUCTION');
    house.clock.set(new Date(endsAt));
    const late = await house.call('post', `/auctions/${id}/deposit`, house.user()).expect(409);
    expect(late.body.code).toBe('AUCTION_NOT_OPEN');
  });

  test('BR-17: people who pay at the same moment get different numbers', async () => {
    const { id } = await house.publish(house.user());
    const people = await house.bidders(id, 20);
    const numbers = await Promise.all(
      people.map(async (person) => (await house.call('get', `/auctions/${id}/deposit`, person)).body.bidderNo as number),
    );
    expect(numbers.sort((a, b) => a - b)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
  });

  test('BR-28: money that arrives after the auction closed goes back', async () => {
    const { id } = await house.publish(house.user());
    const bidder = house.user();
    const { body } = await house.call('post', `/auctions/${id}/deposit`, bidder).expect(200);
    house.clock.forward(2 * HOUR);
    await house.sweep();
    expect(await house.depositStatus(bidder, id)).toBe('EXPIRED');
    await house.pay('DEPOSIT', body.deposit.id);
    await house.sweep();
    expect(await house.depositStatus(bidder, id)).toBe('EXPIRED');
    expect(await refundsOf(bidder)).toEqual(['PAID_TOO_LATE SUCCEEDED 100000']);
  });

  test('answers 503 while the gateway is down, and works again afterwards', async () => {
    const { id } = await house.publish(house.user());
    const bidder = house.user();
    house.gateway.failing = true;
    await house.call('post', `/auctions/${id}/deposit`, bidder).expect(503);
    house.gateway.failing = false;
    await house.call('post', `/auctions/${id}/deposit`, bidder).expect(200);
  });
});

describe('notifications of the gateway', () => {
  test('AC-21: a wrong signature changes nothing', async () => {
    const { id } = await house.publish(house.user());
    const bidder = house.user();
    const { body } = await house.call('post', `/auctions/${id}/deposit`, bidder).expect(200);
    const paymentRef = (body.payUrl as string).replace('https://pay.example.com/', 'ref-');
    const notification = { id: randomUUID(), paymentRef, status: 'SUCCEEDED', amount: 100_000 };
    await house.notify(notification, 'a'.repeat(32)).expect(401);
    await house.call('post', '/payment-notifications').send(notification).expect(401);
    expect(await house.depositStatus(bidder, id)).toBe('PENDING');

    const wrong = await house.notify({ ...notification, amount: 90_000 }).expect(409);
    expect(wrong.body.code).toBe('PAYMENT_MISMATCH');
    await house.notify({ ...notification, paymentRef: 'unknown' }).expect(404);
    await house.notify({ ...notification, status: 'FAILED' }).expect(204);
    expect(await house.depositStatus(bidder, id)).toBe('PENDING');
    await house.notify(notification).expect(204);
    expect(await house.depositStatus(bidder, id)).toBe('HELD');
  });

  test('AC-17: the same success twice, at the same time, counts once', async () => {
    const { winner, seller } = await closedAuction();
    const { id } = await house.offerOf(winner);
    await house.call('post', `/offers/${id}/payment`, winner).expect(200);
    const notification = randomUUID();
    await Promise.all([house.pay('OFFER', id, notification), house.pay('OFFER', id, notification), house.pay('OFFER', id)]);
    expect(await credits(seller)).toEqual(['SALE 3000000']);
    expect(await refundsOf(winner)).toEqual([]);
  });
});

describe('the end of an auction', () => {
  test('AC-13: the winner owes the rest, the two lowest get their deposit back', async () => {
    const { id, winner, runnerUp, third, fourth } = await closedAuction();
    await house.sweep();
    expect(await house.auction(id)).toMatchObject({ status: 'AWAITING_PAYMENT', currentPrice: 3_000_000 });
    expect(await house.offerOf(winner)).toMatchObject({ role: 'WINNER', status: 'PENDING', amountDue: 2_900_000 });
    expect(await refundsOf(third)).toEqual([RETURNED]);
    expect(await refundsOf(fourth)).toEqual([RETURNED]);
    expect(await house.depositStatus(third, id)).toBe('REFUNDED');
    expect(await house.depositStatus(runnerUp, id)).toBe('HELD');
  });

  test('AC-14: the winner pays', async () => {
    const { id, seller, winner, runnerUp } = await closedAuction();
    expect(await house.payOffer(winner)).toMatchObject({ status: 'PAID' });
    await house.sweep();
    expect((await house.auction(id)).status).toBe('SOLD');
    expect(await house.depositStatus(winner, id)).toBe('APPLIED');
    expect(await refundsOf(runnerUp)).toEqual([RETURNED]);
    expect(await credits(seller)).toEqual(['SALE 3000000']);
  });

  test('AC-15: the winner does not pay, the runner-up is asked and pays', async () => {
    const { id, seller, winner, runnerUp } = await closedAuction();
    house.clock.forward(PAST_OFFER - 1);
    await house.sweep();
    expect((await house.offerOf(winner)).status).toBe('PENDING');
    house.clock.forward(1);
    await house.sweep();
    expect(await house.depositStatus(winner, id)).toBe('FORFEITED');
    expect(await credits(seller)).toEqual(['FORFEITED_DEPOSIT 100000']);
    const offer = await house.offerOf(runnerUp);
    expect(offer).toMatchObject({ role: 'RUNNER_UP', status: 'PENDING', price: 2_500_000, amountDue: 2_400_000 });
    expect(offer.expiresAt).toBe(new Date((await house.clock.now()).getTime() + 24 * HOUR).toISOString());
    await house.payOffer(runnerUp);
    expect((await house.auction(id)).status).toBe('SOLD');
    expect(await credits(seller)).toEqual(['SALE 2500000', 'FORFEITED_DEPOSIT 100000']);
  });

  test('AC-16: the runner-up declines, the winner cannot', async () => {
    const { id, winner, runnerUp } = await closedAuction();
    const { id: first } = await house.offerOf(winner);
    const refused = await house.call('post', `/offers/${first}/decline`, winner).expect(409);
    expect(refused.body.code).toBe('OFFER_NOT_DECLINABLE');
    house.clock.forward(PAST_OFFER);
    await house.sweep();
    const { id: second } = await house.offerOf(runnerUp);
    await house.call('post', `/offers/${second}/decline`, runnerUp).expect(200);
    await house.sweep();
    expect((await house.auction(id)).status).toBe('UNSOLD');
    expect(await refundsOf(runnerUp)).toEqual([RETURNED]);
    expect((await house.call('post', `/offers/${second}/decline`, runnerUp).expect(409)).body.code).toBe('OFFER_CLOSED');
  });

  test('BR-22: a runner-up who lets the offer expire loses nothing', async () => {
    const { id, runnerUp } = await closedAuction();
    house.clock.forward(PAST_OFFER);
    await house.sweep();
    house.clock.forward(PAST_OFFER);
    await house.sweep();
    await house.sweep();
    expect((await house.auction(id)).status).toBe('UNSOLD');
    expect(await refundsOf(runnerUp)).toEqual([RETURNED]);
  });

  test('AC-18: money for an expired offer goes back, once', async () => {
    const { id, winner } = await closedAuction();
    const { id: offerId } = await house.offerOf(winner);
    await house.call('post', `/offers/${offerId}/payment`, winner).expect(200);
    house.clock.forward(PAST_OFFER);
    await house.sweep();
    house.gateway.refunds.clear();
    await house.pay('OFFER', offerId);
    await house.pay('OFFER', offerId);
    await house.sweep();
    await house.sweep();
    expect([...house.gateway.refunds.values()].map(({ amount }) => amount)).toEqual([2_900_000]);
    expect(await house.depositStatus(winner, id)).toBe('FORFEITED');
    expect((await house.call('post', `/offers/${offerId}/payment`, winner).expect(409)).body.code).toBe('OFFER_CLOSED');
  });

  test('BR-18: without a bid it is unsold', async () => {
    const { id } = await house.publish(house.user());
    const [person] = await house.bidders(id, 1);
    house.clock.forward(2 * HOUR);
    await house.sweep();
    await house.sweep();
    expect((await house.auction(id)).status).toBe('UNSOLD');
    expect(await refundsOf(person!)).toEqual([RETURNED]);
  });

  test('AC-11: two servers close it at the same time, once', async () => {
    const { id, winner, third } = await endedAuction();
    await Promise.all([0, 1, 0, 1].map((server) => house.servers[server]!.get(WakeUps).run('close-auction', id)));
    await Promise.all([house.sweep(0), house.sweep(1)]);
    expect((await house.offerOf(winner)).role).toBe('WINNER');
    expect(await refundsOf(third)).toEqual([RETURNED]);
    // One call for each of the two lowest bidders: a refund in progress is not started again.
    expect(house.gateway.refundAttempts).toBe(2);
  });

  test('AC-29: the offer of somebody else does not exist', async () => {
    const { winner, runnerUp } = await closedAuction();
    const { id } = await house.offerOf(winner);
    for (const [method, path] of [['get', ''], ['post', '/payment'], ['post', '/decline']] as const) {
      const { body } = await house.call(method, `/offers/${id}${path}`, runnerUp).expect(404);
      expect(body.code).toBe('OFFER_NOT_FOUND');
    }
  });
});

describe('cancelling', () => {
  const admin = () => house.user({ roles: ['ADMIN'] });

  test('BR-05: the seller can before the start, not after', async () => {
    const seller = house.user();
    const { id } = await house.publish(seller);
    const [person] = await house.bidders(id, 1);
    await house.call('post', `/my-auctions/${id}/cancel`, house.user()).expect(404);
    await house.call('post', `/my-auctions/${id}/cancel`, seller).expect(200);
    await house.sweep();
    expect(await refundsOf(person!)).toEqual([RETURNED]);
    expect((await house.auction(id)).status).toBe('CANCELLED');

    const running = await house.publish(seller);
    house.clock.forward(2 * MINUTE);
    const late = await house.call('post', `/my-auctions/${running.id}/cancel`, seller).expect(409);
    expect(late.body.code).toBe('CANCEL_NOT_ALLOWED');
  });

  test('AC-19: an administrator cancels, all 20 get their money and one notice', async () => {
    const seller = house.user();
    const { id } = await house.publish(seller);
    const people = await house.bidders(id, 20);
    await house.call('post', `/admin/auctions/${id}/cancel`, admin()).send({}).expect(400);
    await house.call('post', `/admin/auctions/${id}/cancel`, admin()).send({ reason: 'Fake goods' }).expect(200);
    await house.sweep();
    expect(house.gateway.refunds.size).toBe(20);
    expect(await house.auction(id)).toMatchObject({ status: 'CANCELLED', cancelReason: 'Fake goods' });
    for (const person of people) {
      await expect.poll(() => house.notices(person)).toEqual(['AUCTION_CANCELLED', 'DEPOSIT_REFUNDED']);
    }
    await expect.poll(() => house.outboxPending()).toBe(0);
    for (const person of [seller, ...people]) {
      expect((await house.notices(person)).filter((type) => type === 'AUCTION_CANCELLED')).toHaveLength(1);
    }
  });

  test('BR-24: closes the open offer, a forfeited deposit stays with the seller', async () => {
    const { id, winner, runnerUp } = await closedAuction();
    house.clock.forward(PAST_OFFER);
    await house.sweep();
    await house.call('post', `/admin/auctions/${id}/cancel`, admin()).send({ reason: 'Fake goods' }).expect(200);
    await house.sweep();
    expect((await house.offerOf(runnerUp)).status).toBe('CANCELLED');
    expect(await refundsOf(runnerUp)).toEqual([RETURNED]);
    expect(await house.depositStatus(winner, id)).toBe('FORFEITED');
    expect(await refundsOf(winner)).toEqual([]);
  });
});

test('AC-20: a refund fails five times, an administrator runs it again', async () => {
  const seller = house.user();
  const { id } = await house.publish(seller);
  const [person] = await house.bidders(id, 1);
  await house.call('post', `/my-auctions/${id}/cancel`, seller).expect(200);
  // The worst case: the money goes back, but the answer is lost, so we have to ask again.
  house.gateway.losingAnswers = true;
  await house.sweep();
  await house.sweep();
  // Not again before its time.
  expect(house.gateway.refundAttempts).toBe(1);
  for (let attempt = 2; attempt <= 6; attempt++) {
    house.clock.forward(3 * HOUR);
    await house.sweep();
  }
  expect(house.gateway.refundAttempts).toBe(5);
  expect(await refundsOf(person!)).toEqual(['DEPOSIT_RETURNED FAILED 100000']);

  const admin = house.user({ roles: ['ADMIN'] });
  const failed = (await house.call('get', '/admin/refunds', admin).expect(200)).body.items as { id: number }[];
  house.gateway.losingAnswers = false;
  await house.call('post', `/admin/refunds/${failed[0]!.id}/retry`, admin).expect(200);
  const again = await house.call('post', `/admin/refunds/${failed[0]!.id}/retry`, admin).expect(409);
  expect(again.body.code).toBe('REFUND_NOT_FAILED');
  await house.sweep();
  expect(await refundsOf(person!)).toEqual([RETURNED]);
  expect(await house.depositStatus(person!, id)).toBe('REFUNDED');
  // Six requests, one key: the gateway moved the money once.
  expect(house.gateway.refundAttempts).toBe(6);
  expect(house.gateway.refunds.size).toBe(1);
});
