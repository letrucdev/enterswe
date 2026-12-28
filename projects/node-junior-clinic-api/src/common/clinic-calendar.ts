import { Injectable } from '@nestjs/common';
import { Clock } from './clock.ts';

export const CLINIC_TIME_ZONE = 'Asia/Ho_Chi_Minh';

/** Answers "which day" and "what time" at the clinic. The database only knows instants. */
@Injectable()
export class ClinicCalendar {
  constructor(private readonly clock: Clock) {}

  today(): Temporal.PlainDate {
    return this.at(this.clock.now()).toPlainDate();
  }

  startOf(day: Temporal.PlainDate): Date {
    return new Date(day.toZonedDateTime(CLINIC_TIME_ZONE).epochMilliseconds);
  }

  at(instant: Date): Temporal.ZonedDateTime {
    return Temporal.Instant.fromEpochMilliseconds(instant.getTime()).toZonedDateTimeISO(CLINIC_TIME_ZONE);
  }
}
