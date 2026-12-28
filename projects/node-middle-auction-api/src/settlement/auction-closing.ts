import { Injectable, type OnModuleInit } from '@nestjs/common';
import { AuctionCatalog, LockedAuctions } from '../auction/index.ts';
import { findTopTwo } from '../bidding/index.ts';
import { Clock } from '../common/clock.ts';
import { Deposits } from '../deposit/index.ts';
import { CloseMetrics } from '../telemetry/close-metrics.ts';
import { SWEEP_LIMIT, type WakeUpHandler, WakeUps } from '../wake-up/wake-ups.ts';
import { Offers } from './offers.ts';

@Injectable()
export class AuctionClosing implements WakeUpHandler, OnModuleInit {
  constructor(
    private readonly catalog: AuctionCatalog,
    private readonly locked: LockedAuctions,
    private readonly deposits: Deposits,
    private readonly offers: Offers,
    private readonly wakeUps: WakeUps,
    private readonly metrics: CloseMetrics,
    private readonly clock: Clock,
  ) {}

  onModuleInit(): void {
    this.wakeUps.register('close-auction', this);
  }

  // #region close
  /** BR-18, BR-19 */
  wake(id: number): Promise<Date | undefined> {
    return this.locked.change(id, async (change) => {
      const { manager, auction, tell } = change;
      if (auction.status !== 'PUBLISHED') {
        return undefined;
      }
      const now = await this.clock.now(manager);
      if (!auction.hasEnded(now)) {
        return auction.endsAt;
      }
      auction.close(now);
      const [winner, runnerUp] = await findTopTwo(manager, id);
      await this.deposits.expirePending(change);
      await this.deposits.refundHeld(
        change,
        [winner, runnerUp].flatMap((bid) => bid?.bidderId ?? []),
      );
      if (winner) {
        await this.offers.create(change, 'WINNER', winner);
      } else {
        await tell({ type: 'AuctionUnsold', auctionId: id, sellerId: auction.sellerId });
      }
      this.metrics.closed(now.getTime() - auction.endsAt.getTime());
      return undefined;
    });
  }
  // #endregion close

  findOverdue(): Promise<number[]> {
    return this.catalog.findOverdue(SWEEP_LIMIT);
  }
}
