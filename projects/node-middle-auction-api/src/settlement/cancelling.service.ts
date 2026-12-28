import { Injectable } from '@nestjs/common';
import {
  type AuctionChange,
  type AuctionResponse,
  LockedAuctions,
  requireSeller,
  toAuctionResponse,
} from '../auction/index.ts';
import type { Caller } from '../auth/caller.ts';
import { Clock } from '../common/clock.ts';
import { Deposits } from '../deposit/index.ts';
import { Offers } from './offers.ts';

@Injectable()
export class CancellingService {
  constructor(
    private readonly locked: LockedAuctions,
    private readonly deposits: Deposits,
    private readonly offers: Offers,
    private readonly clock: Clock,
  ) {}

  cancelOwn(seller: Caller, id: number): Promise<AuctionResponse> {
    return this.locked.change(id, async (change) => {
      const { manager, auction } = change;
      requireSeller(auction, seller);
      auction.cancelBySeller(await this.clock.now(manager));
      return this.release(change, null);
    });
  }

  cancelAny(id: number, reason: string): Promise<AuctionResponse> {
    return this.locked.changePublished(id, async (change) => {
      const { manager, auction } = change;
      auction.cancelByAdmin(reason, await this.clock.now(manager));
      return this.release(change, auction.sellerId);
    });
  }

  /** BR-24. @param sellerId who else is told: a seller who cancels knows it already */
  private async release(change: AuctionChange, sellerId: string | null): Promise<AuctionResponse> {
    const { auction, tell } = change;
    const bidderIds = (await this.deposits.findHeld(change)).map(({ bidderId }) => bidderId);
    await this.offers.cancelOpen(change);
    await this.deposits.expirePending(change);
    await this.deposits.refundHeld(change);
    if (sellerId !== null || bidderIds.length > 0) {
      await tell({ type: 'AuctionCancelled', auctionId: auction.id, sellerId, bidderIds });
    }
    return toAuctionResponse(auction);
  }
}
