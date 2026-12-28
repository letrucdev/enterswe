import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClientsModule } from '@nestjs/microservices';
import { OutboxModule, OutboxStorage } from '@nestjs/outbox';
import { fromTypeOrm, PostgresOutboxStore } from '@nestjs/outbox/postgres';
import { DataSource } from 'typeorm';
import type { Env } from '../config/env.ts';
import { AuctionOutbox } from './auction-outbox.ts';
import { producerOptions } from './kafka.ts';
import { OutboxUpkeep } from './outbox-upkeep.ts';
import { TopicSetup } from './topic-setup.ts';
import { KAFKA_CLIENT, TracedKafkaTransport } from './traced-kafka.transport.ts';

@Global()
@Module({
  imports: [
    OutboxModule.forRootAsync({
      imports: [
        ClientsModule.registerAsync([
          {
            name: KAFKA_CLIENT,
            inject: [ConfigService],
            useFactory: (config: ConfigService<Env, true>) =>
              producerOptions(config.get('KAFKA_BROKERS', { infer: true })),
          },
        ]),
      ],
      transports: { kafka: TracedKafkaTransport },
      useFactory: () => ({
        relay: { pollInterval: '1s', lease: '30s', publishTimeout: '10s' },
        // A message that waits holds up the later ones of its auction, so the pause stays short once Kafka is back.
        // The attempts last for more than a day. After them, the later ones would overtake it.
        retry: { attempts: 12_000, backoff: { delay: '1s', maxDelay: '15s' } },
      }),
    }),
  ],
  providers: [
    OutboxUpkeep,
    TopicSetup,
    AuctionOutbox,
    {
      provide: PostgresOutboxStore,
      inject: [DataSource, OutboxStorage],
      // The tables come from our own migration.
      useFactory: (dataSource: DataSource, storage: OutboxStorage) =>
        new PostgresOutboxStore({ executor: fromTypeOrm(dataSource), migrate: false }, storage),
    },
  ],
  exports: [AuctionOutbox],
})
export class MessagingModule {}
