import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpClient, HttpClientModule } from '@nestjs/http-client';
import { ClinicCalendar } from '../common/clinic-calendar.ts';
import type { Env } from '../config/env.ts';
import { HttpReminderGateway } from './http-reminder.gateway.ts';
import { LogReminderGateway } from './log-reminder.gateway.ts';
import { ReminderClaims } from './reminder-claims.ts';
import { ReminderJob } from './reminder.job.ts';
import { ReminderGateway } from './reminder.ts';

@Module({
  imports: [
    HttpClientModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        baseUrl: config.get('CLINIC_REMINDER_GATEWAY_URL', { infer: true }),
        timeout: '2s',
      }),
    }),
  ],
  providers: [
    ReminderClaims,
    ReminderJob,
    {
      provide: ReminderGateway,
      inject: [ConfigService, HttpClient, ClinicCalendar],
      useFactory: (config: ConfigService<Env, true>, http: HttpClient, calendar: ClinicCalendar) =>
        config.get('CLINIC_REMINDER_GATEWAY_URL', { infer: true })
          ? new HttpReminderGateway(http, calendar)
          : new LogReminderGateway(),
    },
  ],
})
export class ReminderModule {}
