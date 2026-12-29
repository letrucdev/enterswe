import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { type AuctionHouse, HOUR, MINUTE, openAuctionHouse } from '../support/auction-house.ts';

let house: AuctionHouse;
beforeAll(async () => {
  house = await openAuctionHouse();
});
afterAll(() => house?.close());

describe('drafts', () => {
  test('BR-01: refuses prices outside the rules, one message per field', async () => {
    const { body } = await house
      .call('post', '/my-auctions', house.user())
      .send({
        title: ' ',
        description: '',
        startingPrice: 15_000,
        bidStep: 500,
        startsAt: 'tomorrow',
        endsAt: '2027-01-01T00:00:00Z',
      })
      .expect(400);
    expect(body.code).toBe('VALIDATION_FAILED');
    expect(Object.keys(body.errors)).toEqual(['title', 'startingPrice', 'bidStep', 'startsAt']);
  });

  test('BR-01: refuses a step above the starting price', async () => {
    const { body } = await house
      .call('post', '/my-auctions', house.user())
      .send({
        title: 'Stamp',
        description: '',
        startingPrice: 10_000,
        bidStep: 11_000,
        startsAt: '2027-01-01T00:00:00Z',
        endsAt: '2027-01-01T01:00:00Z',
      })
      .expect(400);
    expect(body.errors).toHaveProperty('bidStep');
  });

  test('BR-03: nobody but the seller sees a draft, not even an administrator', async () => {
    const seller = house.user();
    const { id } = await house.draft(seller);
    const admin = house.user({ roles: ['ADMIN'] });
    await house.call('get', `/my-auctions/${id}`, seller).expect(200);
    await house.call('get', `/my-auctions/${id}`, admin).expect(404);
    await house.call('get', `/auctions/${id}`).expect(404);
    await house.call('post', `/auctions/${id}/deposit`, house.user()).expect(404);
    await house.call('post', `/admin/auctions/${id}/cancel`, admin).send({ reason: 'x' }).expect(404);
  });

  test('BR-04: is edited until it is published, and only by its seller', async () => {
    const seller = house.user();
    const { id, startsAt, endsAt } = await house.draft(seller);
    const change = { title: 'Oil lamp', description: '', startingPrice: 200_000, bidStep: 5_000, startsAt, endsAt };
    const { body } = await house.call('put', `/my-auctions/${id}`, seller).send(change).expect(200);
    expect(body).toMatchObject({ title: 'Oil lamp', depositAmount: 20_000 });
    expect((await house.call('get', `/my-auctions/${id}`, seller)).body.title).toBe('Oil lamp');

    await house.call('put', `/my-auctions/${id}`, house.user()).send(change).expect(404);
    await house.call('post', `/my-auctions/${id}/publish`, seller).expect(200);
    const late = await house.call('put', `/my-auctions/${id}`, seller).send(change).expect(409);
    expect(late.body.code).toBe('AUCTION_NOT_DRAFT');
  });

  test('a cancelled draft stays invisible', async () => {
    const seller = house.user();
    const { id } = await house.draft(seller);
    await house.call('post', `/my-auctions/${id}/cancel`, seller).expect(200);
    await house.call('get', `/auctions/${id}`).expect(404);
  });
});

describe('access', () => {
  test('refuses a missing token, a foreign audience and an expired token', async () => {
    await house.call('get', '/my-auctions').expect(401);
    await house.call('get', '/my-auctions', house.user({ audience: 'other-app' })).expect(401);
    await house.call('get', '/my-auctions', house.user({ lifetimeSeconds: -120 })).expect(401);
    await house.call('get', '/my-auctions', house.user()).expect(200);
  });

  test('AC-30: only an administrator uses the admin API', async () => {
    const { id } = await house.publish(house.user());
    await house.call('post', `/admin/auctions/${id}/cancel`, house.user()).send({ reason: 'x' }).expect(403);
    await house.call('get', '/admin/refunds', house.user()).expect(403);
    await house.call('get', '/admin/refunds', house.user({ roles: ['ADMIN'] })).expect(200);
  });
});

describe('search', () => {
  const find = async (query: Record<string, unknown>) =>
    (await house.call('get', '/auctions').query(query).expect(200)).body as { items: { id: number }[]; next: string };
  const ids = (page: { items: { id: number }[] }) => page.items.map(({ id }) => id);

  test('AC-31: finds titles with accents when they are typed without', async () => {
    const { id } = await house.publish(house.user(), { title: 'Café crème cup' });
    expect(ids(await find({ keyword: 'cafe creme cup', phase: 'UPCOMING' }))).toContain(id);
    expect(ids(await find({ keyword: 'café crème cup', phase: 'UPCOMING' }))).toContain(id);
    expect(ids(await find({ keyword: 'cafe creme cup', phase: 'LIVE' }))).not.toContain(id);
  });

  test('refuses a character PostgreSQL cannot store', async () => {
    await house.call('get', '/auctions?keyword=%00').expect(400);
  });

  test('walks through the pages without a gap or a repeat', async () => {
    const seller = house.user();
    const published: number[] = [];
    // The same times for all: only the id tells them apart.
    for (let count = 0; count < 5; count++) {
      published.push((await house.publish(seller, { title: 'Paging book' })).id);
    }
    const seen: number[] = [];
    let cursor: string | undefined;
    do {
      const page = await find({ keyword: 'paging', phase: 'UPCOMING', size: 2, cursor });
      seen.push(...ids(page));
      cursor = page.next ?? undefined;
    } while (cursor);
    expect(seen).toEqual(published);
  });

  test('shows what ended last first, also a cancelled one that would have ended later', async () => {
    const seller = house.user();
    const later = Date.now() + 100 * HOUR;
    const cancelled = await house.publish(seller, {
      title: 'Sorting old posters',
      startsAt: new Date(later).toISOString(),
      endsAt: new Date(later + HOUR).toISOString(),
    });
    const closed = await house.publish(seller, { title: 'Sorting old posters' });
    await house.call('post', `/my-auctions/${cancelled.id}/cancel`, seller).expect(200);
    house.clock.forward(2 * HOUR);
    await house.sweep();
    expect(ids(await find({ keyword: 'sorting old posters', phase: 'ENDED' }))).toEqual([closed.id, cancelled.id]);
  });

  test('moves an auction through the phases', async () => {
    const { id } = await house.publish(house.user(), { title: 'Radio in three phases' });
    const phaseOf = async () => {
      const found: string[] = [];
      for (const phase of ['UPCOMING', 'LIVE', 'ENDED']) {
        if (ids(await find({ keyword: 'radio in three phases', phase })).includes(id)) {
          found.push(phase);
        }
      }
      return found;
    };
    expect(await phaseOf()).toEqual(['UPCOMING']);
    house.clock.forward(2 * MINUTE);
    expect(await phaseOf()).toEqual(['LIVE']);
    house.clock.forward(HOUR);
    await house.sweep();
    expect(await phaseOf()).toEqual(['ENDED']);
  });
});
