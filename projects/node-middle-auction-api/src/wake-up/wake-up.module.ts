import { BullModule } from '@nestjs/bullmq';
import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../config/env.ts';
import { queueTelemetry } from './queue-telemetry.ts';
import { Sweeper } from './sweeper.ts';
import { WakeUpProcessor } from './wake-up.processor.ts';
import { WAKE_UP_QUEUE, WakeUps } from './wake-ups.ts';

@Global()
@Module({
  imports: [
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => {
        const url = config.get('REDIS_URL', { infer: true });
        return { connection: { url }, telemetry: queueTelemetry };
      },
    }),
    BullModule.registerQueue({ name: WAKE_UP_QUEUE }),
  ],
  providers: [WakeUps, WakeUpProcessor, Sweeper],
  exports: [WakeUps],
})
export class WakeUpModule {}
