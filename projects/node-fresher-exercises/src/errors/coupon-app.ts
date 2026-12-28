import express, { type ErrorRequestHandler, type Express } from 'express';

const COUPON_ERRORS = {
  COUPON_NOT_FOUND: { status: 404, detail: 'Không có mã giảm giá này' },
  COUPON_EXPIRED: { status: 409, detail: 'Mã giảm giá đã hết hạn' },
  COUPON_USED: { status: 409, detail: 'Mã giảm giá đã được dùng' },
} as const;

class CouponError extends Error {
  readonly code: keyof typeof COUPON_ERRORS;

  constructor(code: keyof typeof COUPON_ERRORS) {
    super(COUPON_ERRORS[code].detail);
    this.code = code;
  }
}

export interface Coupon {
  percent: number;
  expiresAt: Date;
  used: boolean;
}

export type FindCoupon = (code: string) => Promise<Coupon | undefined>;

async function redeem(findCoupon: FindCoupon, code: string, now: Date): Promise<number> {
  const coupon = await findCoupon(code);
  if (!coupon) throw new CouponError('COUPON_NOT_FOUND');
  if (coupon.used) throw new CouponError('COUPON_USED');
  if (coupon.expiresAt <= now) throw new CouponError('COUPON_EXPIRED');
  coupon.used = true;
  return coupon.percent;
}

const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  res.type('application/problem+json');
  if (error instanceof CouponError) {
    res.status(COUPON_ERRORS[error.code].status).json({ code: error.code, ...COUPON_ERRORS[error.code] });
    return;
  }
  console.error(error);
  res.status(500).json({ status: 500, detail: 'Hệ thống gặp lỗi, hãy thử lại sau' });
};

export function createCouponApp(findCoupon: FindCoupon, clock: () => Date): Express {
  const app = express();
  app.post('/api/coupons/:code/redeem', async (req, res) => {
    res.json({ percent: await redeem(findCoupon, req.params.code, clock()) });
  });
  app.use(errorHandler);
  return app;
}
