import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from './order.entity.ts';
import { OrderingService } from './ordering.service.ts';
import { PaidOrderListeners } from './paid-order-listeners.ts';

@Module({
  imports: [TypeOrmModule.forFeature([Order])],
  providers: [OrderingService, PaidOrderListeners],
  exports: [OrderingService, PaidOrderListeners],
})
export class OrderingModule {}
