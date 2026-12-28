import { CurrentUser, Public } from '@nestjs/authentication';
import { Controller, Get, Query } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import type { Caller } from '../auth/caller.ts';
import { NewestFirstQuery, type Page } from '../common/page.ts';
import { readEvent } from '../messaging/envelope.ts';
import { AUCTION_EVENTS_TOPIC } from '../messaging/topics.ts';
import { type NoticeResponse, NoticeService } from './notice.service.ts';

@Controller('api/v1/notices')
export class NoticeController {
  constructor(private readonly notices: NoticeService) {}

  @Get()
  findMine(
    @CurrentUser() caller: Caller,
    @Query({ schema: NewestFirstQuery }) query: NewestFirstQuery,
  ): Promise<Page<NoticeResponse>> {
    return this.notices.findMine(caller, query);
  }
}

@Public()
@Controller()
export class EventConsumer {
  constructor(private readonly notices: NoticeService) {}

  @EventPattern(AUCTION_EVENTS_TOPIC)
  async receive(@Payload() message: unknown): Promise<void> {
    const received = readEvent(message);
    if (received) {
      await this.notices.record(received);
    }
  }
}
