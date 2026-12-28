import { describe, expect, test } from 'vitest';
import { Auction } from '../../src/auction/auction.entity.ts';
import { MINUTE_MS, plus } from '../../src/common/time.ts';

const START = new Date('2027-01-15T13:00:00Z');
const END = plus(START, 60 * MINUTE_MS);
const LAN = { id: 'lan', no: 1 };
const MINH = { id: 'minh', no: 2 };

const DRAFT = {
  title: 'Đồng hồ quả quýt',
  description: '',
  startingPrice: 500_000,
  bidStep: 10_000,
  startsAt: START,
  endsAt: END,
};

function running(): Auction {
  const auction = Auction.draft('seller', DRAFT);
  auction.publish(plus(START, -MINUTE_MS));
  return auction;
}

const codeOf = (action: () => unknown): string => {
  try {
    action();
  } catch (error) {
    return (error as { code: string }).code;
  }
  return 'no error';
};

describe('times', () => {
  test.each([
    ['5 minutes', 5 * MINUTE_MS, 'no error'],
    ['less than 5 minutes', 5 * MINUTE_MS - 1, 'AUCTION_TIME_INVALID'],
    ['7 days', 7 * 24 * 60 * MINUTE_MS, 'no error'],
    ['more than 7 days', 7 * 24 * 60 * MINUTE_MS + 1, 'AUCTION_TIME_INVALID'],
  ])('BR-02: an auction of %s', (_name, duration, expected) => {
    expect(codeOf(() => Auction.draft('seller', { ...DRAFT, endsAt: plus(START, duration) }))).toBe(expected);
  });

  test('BR-02: cannot be published at its start', () => {
    expect(codeOf(() => Auction.draft('seller', DRAFT).publish(START))).toBe('AUCTION_TIME_INVALID');
  });

  test('BR-04: is only edited as a draft', () => {
    expect(codeOf(() => running().edit(DRAFT))).toBe('AUCTION_NOT_DRAFT');
  });

  test.each([
    ['before the start', plus(START, -1), 'AUCTION_NOT_OPEN'],
    ['at the start', START, 'no error'],
    ['just before the end', plus(END, -1), 'no error'],
    ['at the end', END, 'AUCTION_NOT_OPEN'],
  ])('BR-09: a bid %s', (_name, now, expected) => {
    expect(codeOf(() => running().requireBiddingOpen(LAN.id, now))).toBe(expected);
  });
});

describe('prices', () => {
  test('BR-06: the deposit is a tenth of the starting price', () => {
    expect(running().depositAmount).toBe(50_000);
  });

  test('BR-12: the first bid may equal the starting price, the next one adds a step', () => {
    const auction = running();
    expect(codeOf(() => auction.accept(LAN, 499_000, START))).toBe('BID_TOO_LOW');
    auction.accept(LAN, 500_000, START);
    expect(codeOf(() => auction.accept(MINH, 509_000, START))).toBe('BID_TOO_LOW');
    auction.accept(MINH, 510_000, START);
    expect(auction).toMatchObject({ currentPrice: 510_000, highestBidderNo: 2, bidCount: 2, minimumNextBid: 520_000 });
  });

  test('BR-13: the highest bidder does not bid against themselves', () => {
    const auction = running();
    auction.accept(LAN, 500_000, START);
    expect(codeOf(() => auction.accept(LAN, 600_000, START))).toBe('ALREADY_HIGHEST');
  });
});

describe('BR-15: the end', () => {
  test('does not move for a bid exactly two minutes before it', () => {
    const auction = running();
    expect(auction.accept(LAN, 500_000, plus(END, -2 * MINUTE_MS))).toBe(false);
    expect(auction.endsAt).toEqual(END);
  });

  test('AC-08: is two minutes after a bid 30 seconds before it', () => {
    const auction = running();
    const now = plus(END, -30_000);
    expect(auction.accept(LAN, 500_000, now)).toBe(true);
    expect(auction.endsAt).toEqual(plus(now, 2 * MINUTE_MS));
  });

  test('AC-08: does not move for a refused bid', () => {
    const auction = running();
    codeOf(() => auction.accept(LAN, 1_000, plus(END, -30_000)));
    expect(auction.endsAt).toEqual(END);
  });

  test('AC-09: never moves more than 30 minutes', () => {
    const auction = running();
    auction.endsAt = plus(END, 29 * MINUTE_MS);
    auction.accept(LAN, 500_000, plus(auction.endsAt, -30_000));
    expect(auction.endsAt).toEqual(plus(END, 30 * MINUTE_MS));
    expect(auction.accept(MINH, 510_000, plus(auction.endsAt, -30_000))).toBe(false);
  });
});

describe('BR-05: cancelling', () => {
  test('the seller can until the start', () => {
    expect(codeOf(() => running().cancelBySeller(plus(START, -1)))).toBe('no error');
    expect(codeOf(() => running().cancelBySeller(START))).toBe('CANCEL_NOT_ALLOWED');
  });

  test('nobody can once it is over', () => {
    const auction = running();
    auction.close(END);
    expect(auction.status).toBe('UNSOLD');
    expect(codeOf(() => auction.cancelByAdmin('Hàng giả', END))).toBe('CANCEL_NOT_ALLOWED');
  });
});
