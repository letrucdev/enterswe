import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { TerminusModule } from '@nestjs/terminus';
import { ClockModule } from '../common/clock.ts';
import { BirthdayCoupons } from './birthday-coupons.ts';
import { BirthdayHealthIndicator, HealthController } from './birthday.health.ts';

@Module({
  imports: [ScheduleModule.forRoot(), TerminusModule, ClockModule],
  controllers: [HealthController],
  providers: [BirthdayCoupons, BirthdayHealthIndicator],
})
export class BirthdayModule {}
