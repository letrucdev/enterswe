import { Injectable } from '@nestjs/common';
import { OnOutboxMessage, Outbox } from '@nestjs/outbox';
import { DataSource, type EntityManager } from 'typeorm';

// #region pay
@Injectable()
export class Till {
  constructor(
    private readonly dataSource: DataSource,
    private readonly outbox: Outbox<EntityManager>,
  ) {}

  async pay(orderId: number): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      await manager.query(`UPDATE cafe_order SET status = 'PAID' WHERE id = $1`, [orderId]);
      await this.outbox.add(manager, { topic: 'order.paid', payload: { orderId } });
    });
    this.outbox.notify();
  }
}
// #endregion pay

// #region label
@Injectable()
export class LabelPrinter {
  @OnOutboxMessage('order.paid', { consumer: 'label-printer' })
  print({ orderId }: { orderId: number }): void {
    console.log(`Printing the label of order ${orderId}`);
  }
}
// #endregion label
