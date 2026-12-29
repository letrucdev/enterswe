import { CurrentUser } from '@nestjs/authentication';
import { Body, Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import { z } from 'zod';
import { Auction, type AuctionResponse } from '../auction/index.ts';
import type { Caller } from '../auth/caller.ts';
import { RequireRole } from '../auth/roles.guard.ts';
import { IdParam, textField } from '../common/fields.ts';
import { NewestFirstQuery, type Page } from '../common/page.ts';
import type { PaymentLink } from '../payment/index.ts';
import { CancellingService } from './cancelling.service.ts';
import { type OfferResponse, OfferService, type SellerCreditResponse } from './offer.service.ts';

const CancelRequest = z.object({
  reason: textField(
    'A reason to cancel is required',
    Auction.CANCEL_REASON_MAX,
    `The reason can have at most ${Auction.CANCEL_REASON_MAX} characters`,
  ),
});

type CancelRequest = z.infer<typeof CancelRequest>;

@Controller('api/v1/offers')
export class OfferController {
  constructor(private readonly offers: OfferService) {}

  @Get()
  findMine(
    @CurrentUser() caller: Caller,
    @Query({ schema: NewestFirstQuery }) query: NewestFirstQuery,
  ): Promise<Page<OfferResponse>> {
    return this.offers.findMine(caller, query);
  }

  @Get(':id')
  findOne(@CurrentUser() caller: Caller, @Param('id', { schema: IdParam }) id: number): Promise<OfferResponse> {
    return this.offers.findOne(caller, id);
  }

  @Post(':id/payment')
  @HttpCode(200)
  openPayment(@CurrentUser() caller: Caller, @Param('id', { schema: IdParam }) id: number): Promise<PaymentLink> {
    return this.offers.openPayment(caller, id);
  }

  @Post(':id/decline')
  @HttpCode(200)
  decline(@CurrentUser() caller: Caller, @Param('id', { schema: IdParam }) id: number): Promise<OfferResponse> {
    return this.offers.decline(caller, id);
  }
}

@Controller('api/v1')
export class SellerSettlementController {
  constructor(
    private readonly offers: OfferService,
    private readonly cancelling: CancellingService,
  ) {}

  @Get('seller-credits')
  findCredits(
    @CurrentUser() caller: Caller,
    @Query({ schema: NewestFirstQuery }) query: NewestFirstQuery,
  ): Promise<Page<SellerCreditResponse>> {
    return this.offers.findCredits(caller, query);
  }

  @Post('my-auctions/:id/cancel')
  @HttpCode(200)
  cancel(@CurrentUser() caller: Caller, @Param('id', { schema: IdParam }) id: number): Promise<AuctionResponse> {
    return this.cancelling.cancelOwn(caller, id);
  }
}

@RequireRole('ADMIN')
@Controller('api/v1/admin/auctions')
export class AdminAuctionController {
  constructor(private readonly cancelling: CancellingService) {}

  @Post(':id/cancel')
  @HttpCode(200)
  cancel(
    @Param('id', { schema: IdParam }) id: number,
    @Body({ schema: CancelRequest }) { reason }: CancelRequest,
  ): Promise<AuctionResponse> {
    return this.cancelling.cancelAny(id, reason);
  }
}
