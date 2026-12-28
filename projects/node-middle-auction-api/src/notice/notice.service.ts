import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { OutboxInbox } from '@nestjs/outbox';
import { DataSource, Repository } from 'typeorm';
import type { Caller } from '../auth/caller.ts';
import { newestFirst, type NewestFirstQuery, type Page } from '../common/page.ts';
import { LiveGateway } from '../live/index.ts';
import type { AuctionEvent } from '../messaging/auction-event.ts';
import type { Received } from '../messaging/envelope.ts';
import { Notice, type NoticeType } from './notice.entity.ts';
import { noticesFor } from './notices-for.ts';

const CONSUMER = 'notice';

export interface NoticeResponse {
  id: number;
  type: NoticeType;
  auctionId: number;
  offerId: number | null;
  createdAt: string;
}

@Injectable()
export class NoticeService {
  constructor(
    @InjectRepository(Notice) private readonly notices: Repository<Notice>,
    private readonly dataSource: DataSource,
    private readonly inbox: OutboxInbox,
    private readonly live: LiveGateway,
  ) {}

  // #region record
  /**
   * BR-32. Kafka delivers a message again when a server stops before confirming it. The inbox remembers the id in the
   * same transaction as the notices, so the second delivery changes nothing.
   */
  async record({ id, payload }: Received<AuctionEvent>): Promise<void> {
    const received = await this.dataSource.transaction((manager) =>
      Promise.resolve(
        this.inbox.processInTransaction(manager, CONSUMER, id, () =>
          manager.save(noticesFor(payload).map((notice) => manager.create(Notice, notice))),
        ),
      ),
    );
    if (!received.duplicate) {
      received.result.forEach((notice) => this.live.sendNotice(notice.userId, toResponse(notice)));
    }
  }
  // #endregion record

  findMine(caller: Caller, query: NewestFirstQuery): Promise<Page<NoticeResponse>> {
    const mine = this.notices.createQueryBuilder('notice').where('notice.userId = :id', { id: caller.id });
    return newestFirst(mine, query, toResponse);
  }
}

const toResponse = ({ id, type, auctionId, offerId, createdAt }: Notice): NoticeResponse => ({
  id,
  type,
  auctionId,
  offerId,
  createdAt: createdAt.toISOString(),
});
