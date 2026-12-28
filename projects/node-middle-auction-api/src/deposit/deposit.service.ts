import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LockedAuctions } from '../auction/index.ts';
import type { Caller } from '../auth/caller.ts';
import { Clock } from '../common/clock.ts';
import { newestFirst, type NewestFirstQuery, type Page } from '../common/page.ts';
import { BusinessError } from '../error/business-error.ts';
import { type PaymentLink, Payments } from '../payment/index.ts';
import { Deposit, type DepositStatus } from './deposit.entity.ts';

export interface DepositResponse {
  id: number;
  auctionId: number;
  status: DepositStatus;
  amount: number;
  bidderNo: number | null;
  createdAt: string;
}

export interface DepositPayment extends PaymentLink {
  deposit: DepositResponse;
}

@Injectable()
export class DepositService {
  constructor(
    @InjectRepository(Deposit) private readonly deposits: Repository<Deposit>,
    private readonly locked: LockedAuctions,
    private readonly payments: Payments,
    private readonly clock: Clock,
  ) {}

  /** BR-06, BR-07 */
  async open(caller: Caller, auctionId: number): Promise<DepositPayment> {
    const { deposit, payBefore } = await this.locked.changePublished(auctionId, async ({ manager, auction }) => {
      if (auction.isSoldBy(caller.id)) {
        throw new BusinessError('OWN_AUCTION');
      }
      auction.requireDepositsOpen(await this.clock.now(manager));
      const mine = { auctionId, bidderId: caller.id };
      await manager
        .createQueryBuilder()
        .insert()
        .into(Deposit)
        .values({ ...mine, amount: auction.depositAmount })
        .orIgnore()
        .execute();
      return { deposit: await manager.findOneByOrFail(Deposit, mine), payBefore: auction.endsAt };
    });
    if (deposit.status !== 'PENDING') {
      throw new BusinessError('DEPOSIT_ALREADY_PAID');
    }
    const link = await this.payments.open({
      purpose: 'DEPOSIT',
      subjectId: deposit.id,
      auctionId,
      payerId: caller.id,
      amount: deposit.amount,
      payBefore,
    });
    return { deposit: toResponse(deposit), ...link };
  }

  async findOne(caller: Caller, auctionId: number): Promise<DepositResponse> {
    const deposit = await this.deposits.findOneBy({ auctionId, bidderId: caller.id });
    if (!deposit) {
      throw new BusinessError('DEPOSIT_NOT_FOUND');
    }
    return toResponse(deposit);
  }

  findMine(caller: Caller, query: NewestFirstQuery): Promise<Page<DepositResponse>> {
    const mine = this.deposits.createQueryBuilder('deposit').where('deposit.bidderId = :id', { id: caller.id });
    return newestFirst(mine, query, toResponse);
  }
}

const toResponse = ({ id, auctionId, status, amount, bidderNo, createdAt }: Deposit): DepositResponse => ({
  id,
  auctionId,
  status,
  amount,
  bidderNo,
  createdAt: createdAt.toISOString(),
});
