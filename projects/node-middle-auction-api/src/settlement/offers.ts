import { Injectable, type OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThanOrEqual, Repository } from 'typeorm';
import { type AuctionChange, LockedAuctions } from '../auction/index.ts';
import { findTopTwo, type HighestBid } from '../bidding/index.ts';
import { Clock } from '../common/clock.ts';
import { plus } from '../common/time.ts';
import { Deposits } from '../deposit/index.ts';
import { type Payment, type PaymentSubject, PaymentSubjects } from '../payment/index.ts';
import { SWEEP_LIMIT, type WakeUpHandler, WakeUps } from '../wake-up/wake-ups.ts';
import { Offer, type OfferRole } from './offer.entity.ts';
import { type CreditReason, SellerCredit } from './seller-credit.entity.ts';

/** What happens to the right to buy: opened, paid, expired, given up. */
@Injectable()
export class Offers implements PaymentSubject, WakeUpHandler, OnModuleInit {
  constructor(
    @InjectRepository(Offer) private readonly offers: Repository<Offer>,
    private readonly locked: LockedAuctions,
    private readonly deposits: Deposits,
    private readonly subjects: PaymentSubjects,
    private readonly wakeUps: WakeUps,
    private readonly clock: Clock,
  ) {}

  onModuleInit(): void {
    this.subjects.register('OFFER', this);
    this.wakeUps.register('expire-offer', this);
  }

  async create(change: AuctionChange, role: OfferRole, { bidderId, amount }: HighestBid): Promise<void> {
    const { manager, auction, tell, wakeUpAt } = change;
    const offer = manager.create(Offer, {
      auctionId: auction.id,
      buyerId: bidderId,
      role,
      status: 'PENDING',
      price: amount,
      depositAmount: auction.depositAmount,
      expiresAt: plus(await this.clock.now(manager), Offer.LIFETIME_MS),
    });
    await manager.insert(Offer, offer);
    await tell({ type: 'PurchaseOffered', auctionId: auction.id, offerId: offer.id, buyerId: bidderId, role });
    wakeUpAt('expire-offer', offer.id, offer.givenUpAt);
  }

  // #region paid
  /** BR-23 */
  async paid(change: AuctionChange, payment: Payment): Promise<boolean> {
    const { manager, auction, tell } = change;
    const { affected } = await manager.update(Offer, { id: payment.subjectId, status: 'PENDING' }, { status: 'PAID' });
    if (affected === 0) {
      return false;
    }
    const { buyerId, price } = await manager.findOneByOrFail(Offer, { id: payment.subjectId });
    auction.sell();
    await this.deposits.apply(change, buyerId);
    await this.deposits.refundHeld(change);
    await this.credit(change, 'SALE', price);
    await tell({ type: 'AuctionSold', auctionId: auction.id, sellerId: auction.sellerId, buyerId });
    return true;
  }
  // #endregion paid

  // #region expire
  async wake(id: number): Promise<Date | undefined> {
    const { auctionId } = await this.offers.findOneByOrFail({ id });
    return this.locked.change(auctionId, async (change) => {
      const offer = await change.manager.findOneByOrFail(Offer, { id });
      if (offer.status !== 'PENDING') {
        return undefined;
      }
      if ((await this.clock.now(change.manager)) < offer.givenUpAt) {
        return offer.givenUpAt;
      }
      await this.expire(change, offer);
      return undefined;
    });
  }

  /** BR-21, BR-22 */
  private async expire(change: AuctionChange, { id, buyerId, role }: Offer): Promise<void> {
    const { manager, auction, tell } = change;
    await manager.update(Offer, { id }, { status: 'EXPIRED' });
    await tell({ type: 'PurchaseExpired', auctionId: auction.id, offerId: id, buyerId });
    if (role === 'RUNNER_UP') {
      return this.endUnsold(change);
    }
    await this.deposits.forfeit(change, buyerId);
    await this.credit(change, 'FORFEITED_DEPOSIT', auction.depositAmount);
    const [, runnerUp] = await findTopTwo(manager, auction.id);
    return runnerUp ? this.create(change, 'RUNNER_UP', runnerUp) : this.endUnsold(change);
  }
  // #endregion expire

  /** Nobody is left to ask. Whoever still has a deposit here gets it back. */
  async endUnsold(change: AuctionChange): Promise<void> {
    const { auction, tell } = change;
    auction.giveUp();
    await this.deposits.refundHeld(change);
    await tell({ type: 'AuctionUnsold', auctionId: auction.id, sellerId: auction.sellerId });
  }

  async cancelOpen({ manager, auction }: AuctionChange): Promise<void> {
    await manager.update(Offer, { auctionId: auction.id, status: 'PENDING' }, { status: 'CANCELLED' });
  }

  async findOverdue(): Promise<number[]> {
    const lastExpiry = plus(await this.clock.now(this.offers), -Offer.GRACE_MS);
    const due = await this.offers.find({
      select: { id: true },
      where: { status: 'PENDING', expiresAt: LessThanOrEqual(lastExpiry) },
      order: { expiresAt: 'ASC' },
      take: SWEEP_LIMIT,
    });
    return due.map(({ id }) => id);
  }

  private async credit({ manager, auction }: AuctionChange, reason: CreditReason, amount: number): Promise<void> {
    await manager.insert(SellerCredit, { auctionId: auction.id, sellerId: auction.sellerId, reason, amount });
  }
}
