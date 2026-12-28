import { OutboxInbox, OutboxRelay } from '@nestjs/outbox';
import { Injectable, Logger, type OnModuleInit } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { metrics } from '@opentelemetry/api';

/** Longer than any delivery can be late, or a notice would be written twice. */
const KEEP_RECEIVED = '30d';

@Injectable()
export class OutboxUpkeep implements OnModuleInit {
  private readonly logger = new Logger(OutboxUpkeep.name);

  constructor(
    private readonly relay: OutboxRelay,
    private readonly inbox: OutboxInbox,
  ) {}

  /** Grows while Kafka is away, long before users write that their notices are missing. */
  onModuleInit(): void {
    metrics
      .getMeter('auction-api')
      .createObservableGauge('outbox.pending', { description: 'Messages waiting to be sent to Kafka' })
      .addCallback(async (result) => result.observe((await this.relay.stats()).pending));
  }

  @Cron(CronExpression.EVERY_DAY_AT_3AM)
  async prune(): Promise<void> {
    const removed = await this.inbox.prune(KEEP_RECEIVED);
    this.logger.log(`Removed ${removed} received message ids`);
  }
}
