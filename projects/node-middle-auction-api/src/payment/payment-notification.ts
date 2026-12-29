import { createHmac, timingSafeEqual } from 'node:crypto';
import { type CanActivate, type ExecutionContext, Injectable, type RawBodyRequest, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { z } from 'zod';
import type { Env } from '../config/env.ts';

const MAX_ID_LENGTH = 100;

export const PaymentNotification = z.object({
  id: z.string().min(1).max(MAX_ID_LENGTH),
  paymentRef: z.string().min(1).max(MAX_ID_LENGTH),
  status: z.enum(['SUCCEEDED', 'FAILED']),
  amount: z.int().positive(),
});

export type PaymentNotification = z.infer<typeof PaymentNotification>;

const SIGNATURE_HEADER = 'x-signature';

// #region signature
/** BR-25. Checks the bytes as they arrived: parsing and writing them again could change them. */
@Injectable()
export class SignatureGuard implements CanActivate {
  constructor(private readonly config: ConfigService<Env, true>) {}

  canActivate(context: ExecutionContext): boolean {
    const { headers, rawBody } = context.switchToHttp().getRequest<RawBodyRequest<Request>>();
    const secret = this.config.get('AUCTION_WEBHOOK_SECRET', { infer: true });
    const expected = createHmac('sha256', secret).update(rawBody ?? '').digest();
    const received = Buffer.from(String(headers[SIGNATURE_HEADER] ?? ''), 'hex');
    if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
      throw new UnauthorizedException('The signature is wrong');
    }
    return true;
  }
}
// #endregion signature
