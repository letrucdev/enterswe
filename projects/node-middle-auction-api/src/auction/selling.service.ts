import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { Caller } from '../auth/caller.ts';
import { Clock } from '../common/clock.ts';
import { newestFirst, type NewestFirstQuery, type Page } from '../common/page.ts';
import { BusinessError } from '../error/business-error.ts';
import { Auction } from './auction.entity.ts';
import { type AuctionResponse, type AuctionSummary, toAuctionResponse, toSummary } from './auction.responses.ts';
import type { AuctionRequest } from './auction.schemas.ts';
import { LockedAuctions } from './locked-auctions.ts';

@Injectable()
export class SellingService {
  constructor(
    @InjectRepository(Auction) private readonly auctions: Repository<Auction>,
    private readonly locked: LockedAuctions,
    private readonly clock: Clock,
  ) {}

  async create(seller: Caller, request: AuctionRequest): Promise<AuctionResponse> {
    return toAuctionResponse(await this.auctions.save(Auction.draft(seller.id, request)));
  }

  findMine(seller: Caller, query: NewestFirstQuery): Promise<Page<AuctionSummary>> {
    const mine = this.auctions.createQueryBuilder('auction').where('auction.sellerId = :id', { id: seller.id });
    return newestFirst(mine, query, toSummary);
  }

  async findOne(seller: Caller, id: number): Promise<AuctionResponse> {
    const auction = await this.auctions.findOneBy({ id, sellerId: seller.id });
    if (!auction) {
      throw new BusinessError('AUCTION_NOT_FOUND');
    }
    return toAuctionResponse(auction);
  }

  edit(seller: Caller, id: number, request: AuctionRequest): Promise<AuctionResponse> {
    return this.locked.change(id, async ({ manager, auction }) => {
      requireSeller(auction, seller);
      auction.edit(request);
      await manager.update(Auction, { id }, auction);
      return toAuctionResponse(auction);
    });
  }

  publish(seller: Caller, id: number): Promise<AuctionResponse> {
    return this.locked.change(id, async ({ manager, auction, wakeUpAt }) => {
      requireSeller(auction, seller);
      auction.publish(await this.clock.now(manager));
      wakeUpAt('close-auction', id, auction.endsAt);
      return toAuctionResponse(auction);
    });
  }
}

/** BR-04: the auction of somebody else looks as if it did not exist. */
export function requireSeller(auction: Auction, caller: Caller): void {
  if (!auction.isSoldBy(caller.id)) {
    throw new BusinessError('AUCTION_NOT_FOUND');
  }
}
