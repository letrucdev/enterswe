import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { UNCLAIMED_QUEUE, UnclaimedOrders, UnclaimedOrdersProcessor } from './unclaimed-orders.ts';

@Module({
  imports: [
    BullModule.forRootAsync({
      useFactory: () => ({ connection: { url: process.env.REDIS_URL ?? 'redis://localhost:6379' } }),
    }),
    BullModule.registerQueue({ name: UNCLAIMED_QUEUE }),
  ],
  providers: [UnclaimedOrders, UnclaimedOrdersProcessor],
  exports: [UnclaimedOrders],
})
export class UnclaimedModule {}
