import { Injectable, Logger, type OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThanOrEqual, Not, Repository } from 'typeorm';
import { type AuctionChange, LockedAuctions } from '../auction/index.ts';
import type { Caller } from '../auth/caller.ts';
import { Clock } from '../common/clock.ts';
import { newestFirst, type NewestFirstQuery, type Page } from '../common/page.ts';
import { HOUR_MS, MINUTE_MS, plus } from '../common/time.ts';
import { BusinessError } from '../error/business-error.ts';
import { SWEEP_LIMIT, type WakeUpHandler, WakeUps } from '../wake-up/wake-ups.ts';
import { PaymentGateway } from './payment-gateway.ts';
import { PaymentSubjects } from './payment-subjects.ts';
import { Refund, type RefundReason, type RefundStatus } from './refund.entity.ts';

/** BR-29: how long to wait after the first attempt, the second, and so on. */
const RETRY_AFTER_MS = [MINUTE_MS, 5 * MINUTE_MS, 25 * MINUTE_MS, 2 * HOUR_MS, 2 * HOUR_MS];

export interface RefundResponse {
  id: number;
  auctionId: number;
  reason: RefundReason;
  status: RefundStatus;
  amount: number;
  createdAt: string;
}

@Injectable()
export class Refunds implements WakeUpHandler, OnModuleInit {
  private readonly logger = new Logger(Refunds.name);

  constructor(
    @InjectRepository(Refund) private readonly refunds: Repository<Refund>,
    private readonly gateway: PaymentGateway,
    private readonly locked: LockedAuctions,
    private readonly subjects: PaymentSubjects,
    private readonly wakeUps: WakeUps,
    private readonly clock: Clock,
  ) {}

  onModuleInit(): void {
    this.wakeUps.register('send-refund', this);
  }

  /** Saved with the change of the auction and sent after it. A payment that has a refund gets no second one. BR-28 */
  async request({ manager, wakeUpAt }: AuctionChange, paymentIds: number[], reason: RefundReason): Promise<void> {
    if (paymentIds.length === 0) {
      return;
    }
    const now = await this.clock.now(manager);
    const created = await manager.query<{ id: number }[]>(
      `INSERT INTO refund (payment_id, reason, next_attempt_at) SELECT unnest($1::bigint[]), $2, $3
       ON CONFLICT (payment_id) DO NOTHING RETURNING id`,
      [paymentIds, reason, now],
    );
    created.forEach(({ id }) => wakeUpAt('send-refund', id, now));
  }

  // #region wake
  async wake(id: number): Promise<Date | undefined> {
    const now = await this.clock.now(this.refunds);
    const refund = await this.refunds.findOneOrFail({ where: { id }, relations: { payment: true } });
    if (refund.status !== 'PENDING') {
      return undefined;
    }
    if (refund.nextAttemptAt > now) {
      return refund.nextAttemptAt;
    }
    if (refund.attempts >= Refund.MAX_ATTEMPTS) {
      // The server stopped during the last attempt.
      await this.refunds.update({ id, status: 'PENDING' }, { status: 'FAILED' });
      return undefined;
    }
    // Counts the attempt before the call. Of several servers, one gets the row, and a crash leaves a time to try again.
    const nextAttemptAt = plus(now, RETRY_AFTER_MS[refund.attempts] ?? HOUR_MS);
    const { affected } = await this.refunds.update(
      { id, status: 'PENDING', attempts: refund.attempts },
      { attempts: refund.attempts + 1, nextAttemptAt },
    );
    return affected === 0 ? undefined : this.send(refund, nextAttemptAt);
  }

  private async send({ id, attempts, payment }: Refund, nextAttemptAt: Date): Promise<Date | undefined> {
    try {
      // The key stays the same for all attempts: the gateway returns the money once.
      await this.gateway.refund({ paymentRef: payment.providerRef, amount: payment.amount }, `refund-${id}`);
    } catch {
      if (attempts + 1 < Refund.MAX_ATTEMPTS) {
        return nextAttemptAt;
      }
      this.logger.error(`Refund ${id} failed ${Refund.MAX_ATTEMPTS} times and needs an administrator`);
      await this.refunds.update({ id, status: 'PENDING' }, { status: 'FAILED' });
      return undefined;
    }
    await this.locked.change(payment.auctionId, async (change) => {
      const { affected } = await change.manager.update(
        Refund,
        { id, status: Not<RefundStatus>('SUCCEEDED') },
        { status: 'SUCCEEDED' },
      );
      if (affected) {
        await this.subjects.of(payment).refunded?.(change, payment);
      }
    });
    return undefined;
  }
  // #endregion wake

  async findOverdue(): Promise<number[]> {
    const due = await this.refunds.find({
      select: { id: true },
      where: { status: 'PENDING', nextAttemptAt: LessThanOrEqual(await this.clock.now(this.refunds)) },
      order: { nextAttemptAt: 'ASC' },
      take: SWEEP_LIMIT,
    });
    return due.map(({ id }) => id);
  }

  findMine(caller: Caller, query: NewestFirstQuery): Promise<Page<RefundResponse>> {
    return newestFirst(this.withPayment().where('payment.payerId = :id', { id: caller.id }), query, toResponse);
  }

  findFailed(query: NewestFirstQuery): Promise<Page<RefundResponse>> {
    return newestFirst(this.withPayment().where(`refund.status = 'FAILED'`), query, toResponse);
  }

  /** BR-29 */
  async retry(id: number): Promise<RefundResponse> {
    const now = await this.clock.now(this.refunds);
    const { affected } = await this.refunds.update(
      { id, status: 'FAILED' },
      { status: 'PENDING', attempts: 0, nextAttemptAt: now },
    );
    const refund = await this.withPayment().where('refund.id = :id', { id }).getOne();
    if (!refund) {
      throw new BusinessError('REFUND_NOT_FOUND');
    }
    if (affected === 0) {
      throw new BusinessError('REFUND_NOT_FAILED');
    }
    this.wakeUps.at('send-refund', id, now);
    return toResponse(refund);
  }

  private withPayment() {
    return this.refunds.createQueryBuilder('refund').innerJoinAndSelect('refund.payment', 'payment');
  }
}

const toResponse = ({ id, reason, status, createdAt, payment }: Refund): RefundResponse => ({
  id,
  auctionId: payment.auctionId,
  reason,
  status,
  amount: payment.amount,
  createdAt: createdAt.toISOString(),
});
