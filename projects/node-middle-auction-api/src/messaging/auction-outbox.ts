import { Outbox } from '@nestjs/outbox';
import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import type { AuctionEvent, AuctionState } from './auction-event.ts';
import { AUCTION_EVENTS_TOPIC, AUCTION_STATE_TOPIC } from './topics.ts';
import { traceHeaders } from './traced-kafka.transport.ts';

// #region outbox
/** Writes messages in the transaction of the caller: both are saved, or neither. */
@Injectable()
export class AuctionOutbox {
  constructor(private readonly outbox: Outbox<EntityManager>) {}

  addState(manager: EntityManager, state: AuctionState): Promise<void> {
    return this.add(manager, AUCTION_STATE_TOPIC, state);
  }

  addEvent(manager: EntityManager, event: AuctionEvent): Promise<void> {
    return this.add(manager, AUCTION_EVENTS_TOPIC, event);
  }

  /** Call it after the commit: sends now instead of at the next look, up to a second later. */
  sendNow(): void {
    this.outbox.notify();
  }

  private async add(manager: EntityManager, topic: string, payload: AuctionState | AuctionEvent): Promise<void> {
    // The key puts all messages of one auction into one partition, which keeps their order.
    await this.outbox.add(manager, { topic, key: String(payload.auctionId), payload, headers: traceHeaders() });
  }
}
// #endregion outbox
