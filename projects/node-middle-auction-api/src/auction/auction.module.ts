import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuctionCache } from './auction-cache.ts';
import { AuctionCatalog } from './auction-catalog.ts';
import { AuctionController } from './auction.controller.ts';
import { Auction } from './auction.entity.ts';
import { LockedAuctions } from './locked-auctions.ts';
import { SellingController } from './selling.controller.ts';
import { SellingService } from './selling.service.ts';

@Module({
  imports: [TypeOrmModule.forFeature([Auction])],
  controllers: [AuctionController, SellingController],
  providers: [AuctionCatalog, AuctionCache, LockedAuctions, SellingService],
  exports: [AuctionCatalog, LockedAuctions],
})
export class AuctionModule {}
