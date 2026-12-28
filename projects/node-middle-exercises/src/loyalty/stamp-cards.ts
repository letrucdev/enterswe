import { Injectable, type OnModuleInit } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { type PaidOrder, type PaidOrderListener, PaidOrderListeners } from '../ordering/index.ts';

const STAMPS_PER_FREE_DRINK = 10;

@Injectable()
export class StampCards implements PaidOrderListener, OnModuleInit {
  constructor(private readonly listeners: PaidOrderListeners) {}

  onModuleInit(): void {
    this.listeners.register(this);
  }

  /** One statement, so two orders paid at the same moment both count. */
  async orderPaid(manager: EntityManager, { customerId }: PaidOrder): Promise<void> {
    await manager.query(
      `INSERT INTO stamp_card AS card (customer_id, stamps) VALUES ($1, 1)
       ON CONFLICT (customer_id) DO UPDATE
       SET stamps = (card.stamps + 1) % $2, free_drinks = card.free_drinks + (card.stamps + 1) / $2`,
      [customerId, STAMPS_PER_FREE_DRINK],
    );
  }
}
