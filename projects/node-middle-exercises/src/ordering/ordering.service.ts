import { ConflictException, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Order } from './order.entity.ts';
import { PaidOrderListeners } from './paid-order-listeners.ts';

@Injectable()
export class OrderingService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly listeners: PaidOrderListeners,
  ) {}

  pay(id: number): Promise<void> {
    return this.dataSource.transaction(async (manager) => {
      const { affected } = await manager.update(Order, { id, status: 'PLACED' }, { status: 'PAID' });
      if (affected === 0) {
        throw new ConflictException('The order is no longer waiting for payment');
      }
      const { customerId } = await manager.findOneByOrFail(Order, { id });
      await this.listeners.notify(manager, { id, customerId });
    });
  }
}
