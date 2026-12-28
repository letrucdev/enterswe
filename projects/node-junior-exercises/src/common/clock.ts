import { Injectable, Module } from '@nestjs/common';

export const CAFE_TIME_ZONE = 'Asia/Ho_Chi_Minh';

@Injectable()
export class Clock {
  now(): Date {
    return new Date();
  }

  /** The calendar day at the café, whatever the time zone of the server. */
  today(): Temporal.PlainDate {
    return Temporal.Instant.fromEpochMilliseconds(this.now().getTime()).toZonedDateTimeISO(CAFE_TIME_ZONE).toPlainDate();
  }
}

@Module({ providers: [Clock], exports: [Clock] })
export class ClockModule {}
