import { Injectable } from '@nestjs/common';
import { ClinicCalendar } from '../common/clinic-calendar.ts';
import { Clock } from '../common/clock.ts';

const MINUTE_MS = 60_000;
const MIN_LENGTH_MS = 15 * MINUTE_MS;
const MAX_LENGTH_MS = 60 * MINUTE_MS;
const OPENS_AT = Temporal.PlainTime.from('07:00');
const CLOSES_AT = Temporal.PlainTime.from('19:00');

@Injectable()
export class SlotPolicy {
  constructor(
    private readonly calendar: ClinicCalendar,
    private readonly clock: Clock,
  ) {}

  /** BR-04. Opening hours are wall-clock times, so they are compared in the time zone of the clinic. */
  allows(startsAt: Date, endsAt: Date): boolean {
    const length = endsAt.getTime() - startsAt.getTime();
    const start = this.calendar.at(startsAt);
    const end = this.calendar.at(endsAt);
    return (
      startsAt > this.clock.now() &&
      length >= MIN_LENGTH_MS &&
      length <= MAX_LENGTH_MS &&
      start.toPlainDate().equals(end.toPlainDate()) &&
      Temporal.PlainTime.compare(start.toPlainTime(), OPENS_AT) >= 0 &&
      Temporal.PlainTime.compare(end.toPlainTime(), CLOSES_AT) <= 0
    );
  }
}
