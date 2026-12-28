import { Module } from '@nestjs/common';
import { OutboxModule, OutboxStorage } from '@nestjs/outbox';
import { fromTypeOrm, PostgresOutboxStore } from '@nestjs/outbox/postgres';
import { DataSource } from 'typeorm';
import { Members } from './members.ts';
import { WelcomeCoupons } from './welcome-coupons.ts';

@Module({
  imports: [OutboxModule.forRoot({ relay: { pollInterval: '1s' } })],
  providers: [
    Members,
    WelcomeCoupons,
    {
      provide: PostgresOutboxStore,
      inject: [DataSource, OutboxStorage],
      useFactory: (dataSource: DataSource, storage: OutboxStorage) =>
        new PostgresOutboxStore({ executor: fromTypeOrm(dataSource) }, storage),
    },
  ],
})
export class WelcomeModule {}
