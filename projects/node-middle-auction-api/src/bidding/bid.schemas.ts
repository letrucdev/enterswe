import { z } from 'zod';
import { moneyField } from '../common/fields.ts';
import { BusinessError } from '../error/business-error.ts';

const MAX_BID = 100_000_000_000;

/** BR-12. The lowest possible starting price is also the lowest possible bid. */
export const BidRequest = z.object({ amount: moneyField({ min: 10_000, max: MAX_BID, step: 1_000 }) });

export type BidRequest = z.infer<typeof BidRequest>;

export const IDEMPOTENCY_KEY = 'Idempotency-Key';

const Key = z.uuid();

/** `@Headers()` takes no schema, unlike `@Body()` and `@Query()`. */
export function requireIdempotencyKey(header: string | undefined): string {
  const { success, data } = Key.safeParse(header);
  if (!success) {
    throw new BusinessError('VALIDATION_FAILED', { errors: { [IDEMPOTENCY_KEY]: 'Required and must be a UUID' } });
  }
  return data.toLowerCase();
}
