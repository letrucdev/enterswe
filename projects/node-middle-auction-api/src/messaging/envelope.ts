import { Logger } from '@nestjs/common';
import { z } from 'zod';
import { AUCTION_STATUSES } from './auction-status.ts';
import type { AuctionEvent, AuctionState } from './auction-event.ts';

const Id = z.int().positive();

const StateSchema = z.object({
  auctionId: Id,
  version: z.int(),
  status: z.enum(AUCTION_STATUSES),
  currentPrice: z.int().nullable(),
  minimumNextBid: z.int(),
  highestBidderNo: z.int().nullable(),
  bidCount: z.int(),
  endsAt: z.string(),
}) satisfies z.ZodType<AuctionState>;

const EventSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('BidOvertaken'), auctionId: Id, bidderId: z.string() }),
  z.object({
    type: z.literal('PurchaseOffered'),
    auctionId: Id,
    offerId: Id,
    buyerId: z.string(),
    role: z.enum(['WINNER', 'RUNNER_UP']),
  }),
  z.object({ type: z.literal('PurchaseExpired'), auctionId: Id, offerId: Id, buyerId: z.string() }),
  z.object({ type: z.literal('AuctionSold'), auctionId: Id, sellerId: z.string(), buyerId: z.string() }),
  z.object({ type: z.literal('AuctionUnsold'), auctionId: Id, sellerId: z.string() }),
  z.object({
    type: z.literal('AuctionCancelled'),
    auctionId: Id,
    sellerId: z.string().nullable(),
    bidderIds: z.array(z.string()),
  }),
  z.object({ type: z.literal('DepositRefunded'), auctionId: Id, bidderId: z.string() }),
]) satisfies z.ZodType<AuctionEvent>;

export interface Received<T> {
  /** The same for every delivery of one message. */
  id: string;
  payload: T;
}

const logger = new Logger('Messages');

// #region parse
/**
 * A message that cannot be read never becomes readable. Throwing would deliver it again for ever and hold up all
 * messages behind it, so it is logged and skipped.
 */
function reader<T>(schema: z.ZodType<T>) {
  const Envelope = z.object({ id: z.string(), payload: schema });
  return (message: unknown): Received<T> | undefined => {
    const { data, error } = Envelope.safeParse(message);
    if (error) {
      logger.error(`Skipped a message: ${z.prettifyError(error)}`);
    }
    return data;
  };
}
// #endregion parse

export const readState = reader<AuctionState>(StateSchema);
export const readEvent = reader<AuctionEvent>(EventSchema);
