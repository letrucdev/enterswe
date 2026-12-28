import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';

export interface PaidOrder {
  id: number;
  customerId: string;
}

/** Something that must happen together with a payment, or not at all. */
export interface PaidOrderListener {
  orderPaid(manager: EntityManager, order: PaidOrder): Promise<void>;
}

/** The interested modules register themselves here, so ordering knows none of them. */
@Injectable()
export class PaidOrderListeners {
  private readonly listeners: PaidOrderListener[] = [];

  register(listener: PaidOrderListener): void {
    this.listeners.push(listener);
  }

  /** One after the other: they share one database connection. */
  async notify(manager: EntityManager, order: PaidOrder): Promise<void> {
    for (const listener of this.listeners) {
      await listener.orderPaid(manager, order);
    }
  }
}
