import { Injectable } from '@nestjs/common';
import { DataSource, type EntityManager } from 'typeorm';
import { BusinessError } from '../error/business-error.ts';
import type { AuctionEvent } from '../messaging/auction-event.ts';
import { AuctionOutbox } from '../messaging/auction-outbox.ts';
import { type WakeUpKind, WakeUps } from '../wake-up/wake-ups.ts';
import { AuctionCache } from './auction-cache.ts';
import { Auction } from './auction.entity.ts';

/** One transaction that holds the lock of one auction. */
export interface AuctionChange {
  readonly manager: EntityManager;
  readonly auction: Auction;
  /** Saved with the change, sent after it. */
  readonly tell: (event: AuctionEvent) => Promise<void>;
  /** Scheduled once the change is committed, or not at all. */
  readonly wakeUpAt: (kind: WakeUpKind, id: number, when: Date) => void;
}

/** The only way to change an auction, and everything that hangs on it: bids, deposits, offers. */
@Injectable()
export class LockedAuctions {
  constructor(
    private readonly dataSource: DataSource,
    private readonly outbox: AuctionOutbox,
    private readonly wakeUps: WakeUps,
    private readonly cache: AuctionCache,
  ) {}

  // #region change
  /**
   * Runs `work` in a transaction that holds the row of the auction, so all changes of one auction take turns.
   * Saves the auction and tells its watchers when `work` changed something they can see.
   */
  async change<T>(id: number, work: (change: AuctionChange) => Promise<T>): Promise<T> {
    const wakeUps: (() => void)[] = [];
    let changed = false;
    const result = await this.dataSource.transaction(async (manager) => {
      const auction = await manager.findOne(Auction, { where: { id }, lock: { mode: 'pessimistic_write' } });
      if (!auction) {
        throw new BusinessError('AUCTION_NOT_FOUND');
      }
      const { version } = auction;
      const outcome = await work({
        manager,
        auction,
        tell: (event) => this.outbox.addEvent(manager, event),
        wakeUpAt: (kind, id, when) => wakeUps.push(() => this.wakeUps.at(kind, id, when)),
      });
      changed = auction.version !== version;
      if (changed) {
        await manager.update(Auction, { id }, auction);
        await this.outbox.addState(manager, auction.toState());
      }
      return outcome;
    });
    if (changed) {
      await this.cache.drop(id);
    }
    this.outbox.sendNow();
    wakeUps.forEach((schedule) => schedule());
    return result;
  }
  // #endregion change

  /** For everybody but the seller: a draft looks as if it did not exist. BR-03 */
  changePublished<T>(id: number, work: (change: AuctionChange) => Promise<T>): Promise<T> {
    return this.change(id, (change) => {
      if (!change.auction.isPublic) {
        throw new BusinessError('AUCTION_NOT_FOUND');
      }
      return work(change);
    });
  }
}
