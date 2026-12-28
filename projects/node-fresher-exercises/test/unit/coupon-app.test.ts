import request from 'supertest';
import { expect, test, vi } from 'vitest';
import { createCouponApp, type Coupon, type FindCoupon } from '../../src/errors/coupon-app.ts';

const now = new Date('2026-03-01T00:00:00Z');
const redeem = (findCoupon: FindCoupon) =>
  request(createCouponApp(findCoupon, () => now)).post('/api/coupons/TET/redeem');
const found = (change: Partial<Coupon>): FindCoupon => {
  const coupon = { percent: 10, expiresAt: new Date('2026-03-02T00:00:00Z'), used: false, ...change };
  return () => Promise.resolve(coupon);
};

test('a valid coupon works once', async () => {
  const findCoupon = found({});
  expect((await redeem(findCoupon)).body).toEqual({ percent: 10 });
  expect((await redeem(findCoupon)).body).toMatchObject({ status: 409, code: 'COUPON_USED' });
});

test('unknown and expired coupons have their own code', async () => {
  expect((await redeem(() => Promise.resolve(undefined))).body).toMatchObject({ status: 404, code: 'COUPON_NOT_FOUND' });
  expect((await redeem(found({ expiresAt: now }))).body).toMatchObject({ status: 409, code: 'COUPON_EXPIRED' });
});

test('an unexpected error is logged, not shown', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const response = await redeem(() => Promise.reject(new Error('connect ECONNREFUSED 10.0.0.5:5432')));
  expect(response.status).toBe(500);
  expect(response.text).not.toContain('10.0.0.5');
  expect(log).toHaveBeenCalledOnce();
});
