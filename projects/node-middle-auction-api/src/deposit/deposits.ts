import { Injectable, type OnModuleInit } from '@nestjs/common';
import { type EntityManager, In, IsNull, Not } from 'typeorm';
import type { AuctionChange } from '../auction/index.ts';
import { BusinessError } from '../error/business-error.ts';
import { type Payment, type PaymentSubject, PaymentSubjects, Refunds } from '../payment/index.ts';
import { Deposit, type DepositStatus } from './deposit.entity.ts';

/** What happens to the deposits of an auction. Every method runs inside a locked change. */
@Injectable()
export class Deposits implements PaymentSubject, OnModuleInit {
  constructor(
    private readonly subjects: PaymentSubjects,
    private readonly refunds: Refunds,
  ) {}

  onModuleInit(): void {
    this.subjects.register('DEPOSIT', this);
  }

  // #region paid
  /** The lock of the auction keeps two payments from getting the same number. */
  async paid({ manager, auction }: AuctionChange, payment: Payment): Promise<boolean> {
    const numbered = await manager.countBy(Deposit, { auctionId: auction.id, bidderNo: Not(IsNull()) });
    const { affected } = await manager.update(
      Deposit,
      { id: payment.subjectId, status: 'PENDING' },
      { status: 'HELD', bidderNo: numbered + 1, paymentId: payment.id },
    );
    return affected === 1;
  }
  // #endregion paid

  async refunded({ manager, tell }: AuctionChange, payment: Payment): Promise<void> {
    // A second payment for the same deposit also goes back, but that one was never the deposit.
    const { affected } = await manager.update(
      Deposit,
      { id: payment.subjectId, paymentId: payment.id, status: 'REFUND_DUE' },
      { status: 'REFUNDED' },
    );
    if (affected) {
      await tell({ type: 'DepositRefunded', auctionId: payment.auctionId, bidderId: payment.payerId });
    }
  }

  /** BR-11. @returns the number others see */
  async requireHeld(manager: EntityManager, auctionId: number, bidderId: string): Promise<number> {
    const deposit = await manager.findOneBy(Deposit, { auctionId, bidderId, status: 'HELD' });
    if (!deposit?.bidderNo) {
      throw new BusinessError('DEPOSIT_REQUIRED');
    }
    return deposit.bidderNo;
  }

  findHeld({ manager, auction }: AuctionChange): Promise<Deposit[]> {
    return manager.findBy(Deposit, { auctionId: auction.id, status: 'HELD' });
  }

  /** From now on, money that arrives for these deposits goes back. */
  async expirePending({ manager, auction }: AuctionChange): Promise<void> {
    await manager.update(Deposit, { auctionId: auction.id, status: 'PENDING' }, { status: 'EXPIRED' });
  }

  // #region refund
  async refundHeld(change: AuctionChange, except: string[] = []): Promise<void> {
    const due = (await this.findHeld(change)).filter(({ bidderId }) => !except.includes(bidderId));
    if (due.length === 0) {
      return;
    }
    await change.manager.update(Deposit, { id: In(due.map(({ id }) => id)) }, { status: 'REFUND_DUE' });
    const payments = due.flatMap(({ paymentId }) => paymentId ?? []);
    await this.refunds.request(change, payments, 'DEPOSIT_RETURNED');
  }
  // #endregion refund

  /** BR-23 */
  apply(change: AuctionChange, bidderId: string): Promise<void> {
    return this.settle(change, bidderId, 'APPLIED');
  }

  /** BR-21 */
  forfeit(change: AuctionChange, bidderId: string): Promise<void> {
    return this.settle(change, bidderId, 'FORFEITED');
  }

  private async settle({ manager, auction }: AuctionChange, bidderId: string, status: DepositStatus): Promise<void> {
    const { affected } = await manager.update(
      Deposit,
      { auctionId: auction.id, bidderId, status: 'HELD' },
      { status },
    );
    if (affected !== 1) {
      throw new Error(`Auction ${auction.id} holds no deposit of its buyer`);
    }
  }
}
