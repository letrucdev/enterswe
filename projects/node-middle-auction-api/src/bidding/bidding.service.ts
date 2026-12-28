import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type EntityManager, Repository } from 'typeorm';
import { Auction, AuctionCatalog, LockedAuctions } from '../auction/index.ts';
import type { Caller } from '../auth/caller.ts';
import { Clock } from '../common/clock.ts';
import { newestFirst, type NewestFirstQuery, type Page } from '../common/page.ts';
import { Deposits } from '../deposit/index.ts';
import { BusinessError } from '../error/business-error.ts';
import { Bid } from './bid.entity.ts';

export interface BidResponse {
  id: number;
  bidderNo: number;
  amount: number;
  placedAt: string;
}

export interface BidResult {
  bid: BidResponse;
  minimumNextBid: number;
  endsAt: string;
  extended: boolean;
}

export interface NewBid {
  auctionId: number;
  amount: number;
  idempotencyKey: string;
}

@Injectable()
export class BiddingService {
  constructor(
    @InjectRepository(Bid) private readonly bids: Repository<Bid>,
    private readonly catalog: AuctionCatalog,
    private readonly locked: LockedAuctions,
    private readonly deposits: Deposits,
    private readonly clock: Clock,
  ) {}

  // #region place
  async place(caller: Caller, request: NewBid): Promise<BidResult> {
    const replay = await this.findReplay(this.bids.manager, caller, request);
    if (replay) {
      return replay;
    }
    const { auctionId, amount, idempotencyKey } = request;
    return this.locked.changePublished(auctionId, async ({ manager, auction, tell }) => {
      // The same request may have been the one that held the lock.
      const justPlaced = await this.findReplay(manager, caller, request);
      if (justPlaced) {
        return justPlaced;
      }
      const now = await this.clock.now(manager);
      auction.requireBiddingOpen(caller.id, now);
      const bidderNo = await this.deposits.requireHeld(manager, auctionId, caller.id);
      const overtaken = auction.highestBidderId;
      const extended = auction.accept({ id: caller.id, no: bidderNo }, amount, now);

      const bid = manager.create(Bid, {
        auctionId,
        bidderId: caller.id,
        bidderNo,
        amount,
        idempotencyKey,
        extended,
        endsAt: auction.endsAt,
        placedAt: now,
      });
      await manager.insert(Bid, bid);
      if (overtaken) {
        await tell({ type: 'BidOvertaken', auctionId, bidderId: overtaken });
      }
      return toResult(bid, auction.bidStep);
    });
  }
  // #endregion place

  /** BR-14 */
  private async findReplay(
    manager: EntityManager,
    caller: Caller,
    { auctionId, amount, idempotencyKey }: NewBid,
  ): Promise<BidResult | undefined> {
    const bid = await manager.findOneBy(Bid, { bidderId: caller.id, idempotencyKey });
    if (!bid) {
      return undefined;
    }
    if (bid.auctionId !== auctionId || bid.amount !== amount) {
      throw new BusinessError('IDEMPOTENCY_KEY_REUSED');
    }
    const { bidStep } = await manager.findOneByOrFail(Auction, { id: auctionId });
    return toResult(bid, bidStep);
  }

  async findHistory(auctionId: number, query: NewestFirstQuery): Promise<Page<BidResponse>> {
    await this.catalog.find(auctionId);
    return newestFirst(this.bids.createQueryBuilder('bid').where({ auctionId }), query, toResponse);
  }
}

const toResponse = ({ id, bidderNo, amount, placedAt }: Bid): BidResponse => ({
  id,
  bidderNo,
  amount,
  placedAt: placedAt.toISOString(),
});

const toResult = (bid: Bid, bidStep: number): BidResult => ({
  bid: toResponse(bid),
  minimumNextBid: bid.amount + bidStep,
  endsAt: bid.endsAt.toISOString(),
  extended: bid.extended,
});
