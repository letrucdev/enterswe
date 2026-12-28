import { Injectable } from '@nestjs/common';
import { OnOutboxMessage, type OutboxHandlerContext } from '@nestjs/outbox';
import { DataSource } from 'typeorm';
import { MEMBER_JOINED, type MemberJoined } from './members.ts';

@Injectable()
export class WelcomeCoupons {
  constructor(private readonly dataSource: DataSource) {}

  /** The message is remembered in the same transaction as the coupon, so a second delivery gives nothing. */
  @OnOutboxMessage(MEMBER_JOINED, { consumer: 'welcome-coupon' })
  async give({ memberId }: MemberJoined, context: OutboxHandlerContext): Promise<void> {
    await this.dataSource.transaction((manager) =>
      Promise.resolve(
        context.processInTransaction(manager, () =>
          manager.query('INSERT INTO welcome_coupon (member_id) VALUES ($1)', [memberId]),
        ),
      ),
    );
  }
}
