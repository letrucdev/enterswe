import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type EntityManager, Repository } from 'typeorm';
import { LockedAuctions } from '../auction/index.ts';
import type { Caller } from '../auth/caller.ts';
import { Clock } from '../common/clock.ts';
import { newestFirst, type NewestFirstQuery, type Page } from '../common/page.ts';
import { BusinessError } from '../error/business-error.ts';
import { type PaymentLink, Payments } from '../payment/index.ts';
import { Offer, type OfferRole, type OfferStatus } from './offer.entity.ts';
import { Offers } from './offers.ts';
import { type CreditReason, SellerCredit } from './seller-credit.entity.ts';

export interface OfferResponse {
  id: number;
  auctionId: number;
  role: OfferRole;
  status: OfferStatus;
  price: number;
  depositAmount: number;
  amountDue: number;
  expiresAt: string;
}

export interface SellerCreditResponse {
  id: number;
  auctionId: number;
  reason: CreditReason;
  amount: number;
  createdAt: string;
}

/** What people do with their own offers and credits. */
@Injectable()
export class OfferService {
  constructor(
    @InjectRepository(Offer) private readonly offers: Repository<Offer>,
    @InjectRepository(SellerCredit) private readonly credits: Repository<SellerCredit>,
    private readonly locked: LockedAuctions,
    private readonly transitions: Offers,
    private readonly payments: Payments,
    private readonly clock: Clock,
  ) {}

  async findOne(caller: Caller, id: number): Promise<OfferResponse> {
    return toResponse(await this.requireMine(this.offers.manager, caller, id));
  }

  findMine(caller: Caller, query: NewestFirstQuery): Promise<Page<OfferResponse>> {
    const mine = this.offers.createQueryBuilder('offer').where('offer.buyerId = :id', { id: caller.id });
    return newestFirst(mine, query, toResponse);
  }

  findCredits(caller: Caller, query: NewestFirstQuery): Promise<Page<SellerCreditResponse>> {
    const mine = this.credits.createQueryBuilder('credit').where('credit.sellerId = :id', { id: caller.id });
    return newestFirst(mine, query, toCreditResponse);
  }

  async openPayment(caller: Caller, id: number): Promise<PaymentLink> {
    const offer = await this.requireMine(this.offers.manager, caller, id);
    offer.requireOpen(await this.clock.now(this.offers));
    return this.payments.open({
      purpose: 'OFFER',
      subjectId: id,
      auctionId: offer.auctionId,
      payerId: caller.id,
      amount: offer.amountDue,
      payBefore: offer.expiresAt,
    });
  }

  /** BR-22 */
  async decline(caller: Caller, id: number): Promise<OfferResponse> {
    const { auctionId } = await this.requireMine(this.offers.manager, caller, id);
    return this.locked.change(auctionId, async (change) => {
      const { manager } = change;
      const offer = await this.requireMine(manager, caller, id);
      offer.requireOpen(await this.clock.now(manager));
      if (offer.role !== 'RUNNER_UP') {
        throw new BusinessError('OFFER_NOT_DECLINABLE');
      }
      offer.status = 'DECLINED';
      await manager.update(Offer, { id }, { status: offer.status });
      await this.transitions.endUnsold(change);
      return toResponse(offer);
    });
  }

  /** BR-30 */
  private async requireMine(manager: EntityManager, caller: Caller, id: number): Promise<Offer> {
    const offer = await manager.findOneBy(Offer, { id, buyerId: caller.id });
    if (!offer) {
      throw new BusinessError('OFFER_NOT_FOUND');
    }
    return offer;
  }
}

function toResponse(offer: Offer): OfferResponse {
  const { id, auctionId, role, status, price, depositAmount, amountDue, expiresAt } = offer;
  return { id, auctionId, role, status, price, depositAmount, amountDue, expiresAt: expiresAt.toISOString() };
}

const toCreditResponse = ({ id, auctionId, reason, amount, createdAt }: SellerCredit): SellerCreditResponse => ({
  id,
  auctionId,
  reason,
  amount,
  createdAt: createdAt.toISOString(),
});
