import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LockedAuctions } from '../auction/index.ts';
import { BusinessError } from '../error/business-error.ts';
import { PaymentGateway } from './payment-gateway.ts';
import type { PaymentNotification } from './payment-notification.ts';
import { PaymentSubjects } from './payment-subjects.ts';
import { Payment, type PaymentPurpose } from './payment.entity.ts';
import { Refunds } from './refunds.ts';

export interface PaymentRequest {
  purpose: PaymentPurpose;
  subjectId: number;
  auctionId: number;
  payerId: string;
  amount: number;
  payBefore: Date;
}

export interface PaymentLink {
  payUrl: string;
  payBefore: string;
}

@Injectable()
export class Payments {
  constructor(
    @InjectRepository(Payment) private readonly payments: Repository<Payment>,
    private readonly gateway: PaymentGateway,
    private readonly locked: LockedAuctions,
    private readonly subjects: PaymentSubjects,
    private readonly refunds: Refunds,
  ) {}

  // #region open
  /** Call it outside a transaction: the gateway may take seconds. Asking again returns the same link. */
  async open(request: PaymentRequest): Promise<PaymentLink> {
    const { purpose, subjectId, payBefore, amount } = request;
    const known = await this.payments.findOneBy({ purpose, subjectId, payBefore });
    if (known) {
      return toLink(known);
    }
    // Two requests at the same time send the same key, so the gateway opens one session for both.
    const reference = `${purpose}-${subjectId}-${payBefore.getTime()}`.toLowerCase();
    const session = await this.gateway.openSession({ reference, amount, payBefore }, `session-${reference}`);
    await this.payments
      .createQueryBuilder()
      .insert()
      .values({ ...request, providerRef: session.paymentRef, payUrl: session.payUrl })
      .orIgnore()
      .execute();
    return toLink(await this.payments.findOneByOrFail({ purpose, subjectId, payBefore }));
  }
  // #endregion open

  // #region confirm
  /** BR-25, BR-26, BR-28 */
  async confirm({ id, paymentRef, status, amount }: PaymentNotification): Promise<void> {
    const payment = await this.findByRef(paymentRef);
    if (amount !== payment.amount) {
      throw new BusinessError('PAYMENT_MISMATCH');
    }
    if (status === 'FAILED') {
      // The payer can try another card with the same link.
      return;
    }
    await this.locked.change(payment.auctionId, async (change) => {
      const { manager } = change;
      const received = await manager.query<unknown[]>(
        'INSERT INTO payment_notification (id) VALUES ($1) ON CONFLICT DO NOTHING RETURNING id',
        [id],
      );
      if (received.length === 0) {
        return;
      }
      // A second notification with another id must not count the money twice either.
      const { affected } = await manager.update(Payment, { id: payment.id, status: 'CREATED' }, { status: 'SUCCEEDED' });
      if (affected === 0) {
        return;
      }
      if (!(await this.subjects.of(payment).paid(change, payment))) {
        await this.refunds.request(change, [payment.id], 'PAID_TOO_LATE');
      }
    });
  }
  // #endregion confirm

  async findByRef(providerRef: string): Promise<Payment> {
    const payment = await this.payments.findOneBy({ providerRef });
    if (!payment) {
      throw new BusinessError('PAYMENT_NOT_FOUND');
    }
    return payment;
  }
}

const toLink = ({ payUrl, payBefore }: Payment): PaymentLink => ({ payUrl, payBefore: payBefore.toISOString() });
