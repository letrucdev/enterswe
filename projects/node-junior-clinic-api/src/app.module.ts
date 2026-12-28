import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { LoggerModule } from 'nestjs-pino';
import { AccountModule } from './account/account.module.ts';
import { AppointmentModule } from './appointment/appointment.module.ts';
import { AuthModule } from './auth/auth.module.ts';
import { CommonModule } from './common/common.module.ts';
import { Env } from './config/env.ts';
import { loggingOptions } from './config/logging.ts';
import { DatabaseModule } from './database/database.module.ts';
import { ProblemFilter } from './error/problem.filter.ts';
import { validationPipe } from './error/validation.ts';
import { HealthModule } from './health/health.module.ts';
import { ReminderModule } from './reminder/reminder.module.ts';
import { SlotModule } from './slot/slot.module.ts';

@Module({
  imports: [
    // Node.js reads .env (see package.json), so a test never picks it up by accident.
    ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true, validationSchema: Env }),
    LoggerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => loggingOptions(config.get('LOG_LEVEL', { infer: true })),
    }),
    ScheduleModule.forRoot(),
    CommonModule,
    DatabaseModule,
    AuthModule,
    AccountModule,
    SlotModule,
    AppointmentModule,
    ReminderModule,
    HealthModule,
  ],
  providers: [
    { provide: APP_PIPE, useValue: validationPipe },
    { provide: APP_FILTER, useClass: ProblemFilter },
  ],
})
export class AppModule {}
