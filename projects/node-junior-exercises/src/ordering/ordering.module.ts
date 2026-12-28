import { Module } from '@nestjs/common';
import { ClockModule } from '../common/clock.ts';
import { DatabaseOrderNumbers, OrderNumbers } from './order-numbers.ts';
import { OrderController } from './order.controller.ts';

@Module({
  imports: [ClockModule],
  controllers: [OrderController],
  // The only line that knows which implementation runs.
  providers: [{ provide: OrderNumbers, useClass: DatabaseOrderNumbers }],
})
export class OrderingModule {}
