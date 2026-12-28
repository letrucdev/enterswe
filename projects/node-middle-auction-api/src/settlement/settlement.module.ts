import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuctionModule } from '../auction/index.ts';
import { DepositModule } from '../deposit/index.ts';
import { PaymentModule } from '../payment/index.ts';
import { CloseMetrics } from '../telemetry/close-metrics.ts';
import { AuctionClosing } from './auction-closing.ts';
import { CancellingService } from './cancelling.service.ts';
import { Offer } from './offer.entity.ts';
import { OfferService } from './offer.service.ts';
import { Offers } from './offers.ts';
import { SellerCredit } from './seller-credit.entity.ts';
import { AdminAuctionController, OfferController, SellerSettlementController } from './settlement.controller.ts';

@Module({
  imports: [AuctionModule, PaymentModule, DepositModule, TypeOrmModule.forFeature([Offer, SellerCredit])],
  controllers: [OfferController, SellerSettlementController, AdminAuctionController],
  providers: [Offers, OfferService, AuctionClosing, CancellingService, CloseMetrics],
})
export class SettlementModule {}
