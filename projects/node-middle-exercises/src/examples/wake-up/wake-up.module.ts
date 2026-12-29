import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { BillReminders, BillWorker } from './bill-reminders.ts';
import { Oven, OvenWorker } from './oven.ts';

// #region module
@Module({
  imports: [
    BullModule.forRootAsync({
      useFactory: () => ({ connection: { url: process.env.REDIS_URL ?? 'redis://localhost:6379' } }),
    }),
    BullModule.registerQueue({ name: 'bills' }, { name: 'oven' }),
  ],
  providers: [BillReminders, BillWorker, Oven, OvenWorker],
})
export class WakeUpModule {}
// #endregion module
