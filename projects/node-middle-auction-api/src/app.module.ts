import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { ResilienceModule } from '@nestjs/resilience';
import { ScheduleModule } from '@nestjs/schedule';
import { LoggerModule } from 'nestjs-pino';
import { AuctionModule } from './auction/index.ts';
import { AuthModule } from './auth/auth.module.ts';
import { BiddingModule } from './bidding/index.ts';
import { CommonModule } from './common/common.module.ts';
import { Env } from './config/env.ts';
import { loggingOptions } from './config/logging.ts';
import { DatabaseModule } from './database/database.module.ts';
import { DepositModule } from './deposit/index.ts';
import { ProblemFilter } from './error/problem.filter.ts';
import { validationPipe } from './error/validation.ts';
import { HealthModule } from './health/health.module.ts';
import { LiveModule } from './live/index.ts';
import { MessagingModule } from './messaging/messaging.module.ts';
import { NoticeModule } from './notice/index.ts';
import { PaymentModule } from './payment/index.ts';
import { RedisModule } from './redis/redis.module.ts';
import { SettlementModule } from './settlement/index.ts';
import { WakeUpModule } from './wake-up/wake-up.module.ts';

@Module({
  imports: [
    // Node.js reads .env (see package.json), so a test never picks it up by accident.
    ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true, validationSchema: Env }),
    LoggerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => loggingOptions(config.get('LOG_LEVEL', { infer: true })),
    }),
    ScheduleModule.forRoot(),
    ResilienceModule.forRoot({}),
    CommonModule,
    DatabaseModule,
    RedisModule,
    MessagingModule,
    WakeUpModule,
    AuthModule,
    AuctionModule,
    PaymentModule,
    DepositModule,
    BiddingModule,
    SettlementModule,
    LiveModule,
    NoticeModule,
    HealthModule,
  ],
  providers: [
    { provide: APP_PIPE, useValue: validationPipe },
    { provide: APP_FILTER, useClass: ProblemFilter },
  ],
})
export class AppModule {}
