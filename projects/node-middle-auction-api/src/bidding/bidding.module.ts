import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuctionModule } from '../auction/index.ts';
import { SECOND_MS } from '../common/time.ts';
import { DepositModule } from '../deposit/index.ts';
import { RedisCommands } from '../redis/redis.module.ts';
import { BidThrottlerStorage } from './bid-throttler.ts';
import { BidController } from './bid.controller.ts';
import { Bid } from './bid.entity.ts';
import { BiddingService } from './bidding.service.ts';

const MAX_BIDS = 10;
const WINDOW_MS = 10 * SECOND_MS;

@Module({
  imports: [
    AuctionModule,
    DepositModule,
    TypeOrmModule.forFeature([Bid]),
    ThrottlerModule.forRootAsync({
      inject: [RedisCommands],
      useFactory: (redis: RedisCommands) => ({
        throttlers: [{ limit: MAX_BIDS, ttl: WINDOW_MS }],
        storage: new BidThrottlerStorage(redis),
      }),
    }),
  ],
  controllers: [BidController],
  providers: [BiddingService],
})
export class BiddingModule {}
