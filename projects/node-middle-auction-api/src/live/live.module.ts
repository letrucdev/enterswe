import { Module } from '@nestjs/common';
import { AuctionModule } from '../auction/index.ts';
import { LiveGateway } from './live.gateway.ts';
import { StateConsumer } from './state.consumer.ts';

@Module({
  imports: [AuctionModule],
  controllers: [StateConsumer],
  providers: [LiveGateway],
  exports: [LiveGateway],
})
export class LiveModule {}
