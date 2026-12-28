import { Period } from './period.ts';

export type ReservationStatus = 'BOOKED' | 'SEATED' | 'CANCELLED' | 'NO_SHOW';

export type Refusal = 'TABLE_TOO_SMALL' | 'TIME_IN_THE_PAST' | 'TOO_LATE_TO_CANCEL' | 'TOO_EARLY' | 'NOT_BOOKED';

export class ReservationRefused extends Error {
  override readonly name = 'ReservationRefused';

  constructor(readonly reason: Refusal) {
    super(reason);
  }
}

export interface Table {
  id: number;
  seats: number;
}

const STAY_MINUTES = 90;
const CANCEL_UNTIL_MS = 2 * 60 * 60_000;
const WAIT_MS = 15 * 60_000;

/** Everything that can happen to a reservation is a method here. Nobody outside sets a status. */
export class Reservation {
  private current: ReservationStatus = 'BOOKED';

  private constructor(
    readonly tableId: number,
    readonly guests: number,
    readonly period: Period,
  ) {}

  static book(table: Table, guests: number, start: Date, now: Date): Reservation {
    if (guests > table.seats) {
      throw new ReservationRefused('TABLE_TOO_SMALL');
    }
    if (start <= now) {
      throw new ReservationRefused('TIME_IN_THE_PAST');
    }
    return new Reservation(table.id, guests, new Period(start, STAY_MINUTES));
  }

  get status(): ReservationStatus {
    return this.current;
  }

  cancel(now: Date): void {
    this.requireBooked();
    if (this.untilStart(now) < CANCEL_UNTIL_MS) {
      throw new ReservationRefused('TOO_LATE_TO_CANCEL');
    }
    this.current = 'CANCELLED';
  }

  seat(now: Date): void {
    this.requireBooked();
    if (this.untilStart(now) > WAIT_MS) {
      throw new ReservationRefused('TOO_EARLY');
    }
    this.current = 'SEATED';
  }

  /** The table is free again when nobody came within fifteen minutes. */
  giveAway(now: Date): void {
    this.requireBooked();
    if (this.untilStart(now) > -WAIT_MS) {
      throw new ReservationRefused('TOO_EARLY');
    }
    this.current = 'NO_SHOW';
  }

  blocks(period: Period): boolean {
    return (this.current === 'BOOKED' || this.current === 'SEATED') && this.period.overlaps(period);
  }

  private untilStart(now: Date): number {
    return this.period.start.getTime() - now.getTime();
  }

  private requireBooked(): void {
    if (this.current !== 'BOOKED') {
      throw new ReservationRefused('NOT_BOOKED');
    }
  }
}
