import { Logger } from '@nestjs/common';
import { expect, test } from 'vitest';
import { encodeCursor, SearchQuery } from '../../src/auction/auction.schemas.ts';
import { Env } from '../../src/config/env.ts';
import { readEvent } from '../../src/messaging/envelope.ts';
import { noticesFor } from '../../src/notice/notices-for.ts';

Logger.overrideLogger(false);

const typesFor = (...event: Parameters<typeof noticesFor>) =>
  noticesFor(...event).map(({ userId, type }) => `${userId}: ${type}`);

test('an administrator cancels: the seller and every bidder hear of it', () => {
  const event = { type: 'AuctionCancelled' as const, auctionId: 1, bidderIds: ['lan', 'minh'] };
  expect(typesFor({ ...event, sellerId: 'seller' })).toEqual([
    'seller: AUCTION_CANCELLED',
    'lan: AUCTION_CANCELLED',
    'minh: AUCTION_CANCELLED',
  ]);
  expect(typesFor({ ...event, sellerId: null })).toEqual(['lan: AUCTION_CANCELLED', 'minh: AUCTION_CANCELLED']);
});

test('winner and runner-up hear different things', () => {
  const event = { type: 'PurchaseOffered', auctionId: 1, offerId: 5, buyerId: 'lan' } as const;
  expect(typesFor({ ...event, role: 'WINNER' })).toEqual(['lan: AUCTION_WON']);
  expect(typesFor({ ...event, role: 'RUNNER_UP' })).toEqual(['lan: PURCHASE_INVITED']);
});

test('a message that cannot be read is skipped instead of blocking the ones behind it', () => {
  expect(readEvent({ id: 'a', payload: { type: 'Unknown', auctionId: 1 } })).toBeUndefined();
  expect(readEvent(null)).toBeUndefined();
  expect(readEvent({ id: 'a', payload: { type: 'AuctionUnsold', auctionId: 1, sellerId: 's' } })).toBeDefined();
});

test('a cursor survives the round trip, a made-up one is refused', () => {
  const place = { at: new Date('2027-01-15T13:00:00.123Z'), id: 42 };
  expect(SearchQuery.parse({ cursor: encodeCursor(place) }).cursor).toEqual(place);
  expect(SearchQuery.safeParse({ cursor: 'abc' }).success).toBe(false);
});

test('the fake payment gateway has to be asked for, and never in production', () => {
  const accepts = (env: object) => Env.safeParse({ AUCTION_WEBHOOK_SECRET: 'x'.repeat(32), ...env }).success;
  const fake = { AUCTION_FAKE_PAYMENTS: 'true' };
  expect(accepts({})).toBe(false);
  expect(accepts(fake)).toBe(true);
  expect(accepts({ ...fake, NODE_ENV: 'production' })).toBe(false);
  expect(accepts({ AUCTION_PAYMENT_GATEWAY_URL: 'https://pay.example.com', NODE_ENV: 'production' })).toBe(true);
  expect(accepts({ ...fake, OIDC_JWKS_URL: 'http://keycloak:8080/certs' })).toBe(false);
});
