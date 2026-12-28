import { Controller, Inject, Injectable, Logger } from '@nestjs/common';
import { ClientKafka, EventPattern, Payload } from '@nestjs/microservices';
import { lastValueFrom } from 'rxjs';
import { DataSource } from 'typeorm';
import { z } from 'zod';

export const DELIVERIES_TOPIC = 'bean-deliveries';
export const DEAD_LETTER_TOPIC = 'bean-deliveries.dead';

const Delivery = z.object({ messageId: z.uuid(), bean: z.string().min(1).max(50), grams: z.int().positive() });

class UnknownBeanError extends Error {
  override readonly name = 'UnknownBeanError';
}

/** Where messages go that will never work, so that somebody can look at them. */
@Injectable()
export class DeadLetters {
  constructor(@Inject('KAFKA') private readonly kafka: ClientKafka) {}

  async keep(message: unknown, reason: string): Promise<void> {
    await lastValueFrom(this.kafka.emit(DEAD_LETTER_TOPIC, { message, reason }));
  }
}

@Controller()
export class BeanStockConsumer {
  private readonly logger = new Logger(BeanStockConsumer.name);

  constructor(
    private readonly dataSource: DataSource,
    private readonly deadLetters: DeadLetters,
  ) {}

  /** Any other error goes on: the message comes again, and the messages behind it wait. */
  @EventPattern(DELIVERIES_TOPIC)
  async receive(@Payload() message: unknown): Promise<void> {
    try {
      await this.add(Delivery.parse(message));
    } catch (error) {
      if (!(error instanceof z.ZodError || error instanceof UnknownBeanError)) {
        throw error;
      }
      this.logger.error(`Put aside: ${error.message}`);
      await this.deadLetters.keep(message, error.name);
    }
  }

  private async add({ messageId, bean, grams }: z.infer<typeof Delivery>): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      const first = await manager.query<unknown[]>(
        'INSERT INTO received_delivery (message_id) VALUES ($1) ON CONFLICT DO NOTHING RETURNING message_id',
        [messageId],
      );
      if (first.length === 0) {
        return;
      }
      const [, updated] = await manager.query<[unknown, number]>('UPDATE bean_stock SET grams = grams + $2 WHERE bean = $1', [
        bean,
        grams,
      ]);
      if (updated === 0) {
        throw new UnknownBeanError(`No stock is kept for ${bean}`);
      }
    });
  }
}
