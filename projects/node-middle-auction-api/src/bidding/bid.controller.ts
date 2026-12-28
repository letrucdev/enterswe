import { CurrentUser, Public } from '@nestjs/authentication';
import { Body, Controller, Get, Headers, Param, Post, Query, UseGuards } from '@nestjs/common';
import type { Caller } from '../auth/caller.ts';
import { IdParam } from '../common/fields.ts';
import { NewestFirstQuery, type Page } from '../common/page.ts';
import { BidThrottlerGuard } from './bid-throttler.ts';
import { BidRequest, IDEMPOTENCY_KEY, requireIdempotencyKey } from './bid.schemas.ts';
import { BiddingService, type BidResponse, type BidResult } from './bidding.service.ts';

@Controller('api/v1/auctions/:id/bids')
export class BidController {
  constructor(private readonly bidding: BiddingService) {}

  @Get()
  @Public()
  findHistory(
    @Param('id', { schema: IdParam }) id: number,
    @Query({ schema: NewestFirstQuery }) query: NewestFirstQuery,
  ): Promise<Page<BidResponse>> {
    return this.bidding.findHistory(id, query);
  }

  @Post()
  @UseGuards(BidThrottlerGuard)
  place(
    @CurrentUser() caller: Caller,
    @Param('id', { schema: IdParam }) auctionId: number,
    @Headers(IDEMPOTENCY_KEY) key: string | undefined,
    @Body({ schema: BidRequest }) { amount }: BidRequest,
  ): Promise<BidResult> {
    return this.bidding.place(caller, { auctionId, amount, idempotencyKey: requireIdempotencyKey(key) });
  }
}
