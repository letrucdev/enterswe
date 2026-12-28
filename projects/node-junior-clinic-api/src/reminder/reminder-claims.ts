import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ClinicCalendar } from '../common/clinic-calendar.ts';
import { Clock } from '../common/clock.ts';
import type { Reminder } from './reminder.ts';

const BATCH_SIZE = 50;

/** Each method is one statement, so each commits by itself. */
@Injectable()
export class ReminderClaims {
  constructor(
    private readonly dataSource: DataSource,
    private readonly calendar: ClinicCalendar,
    private readonly clock: Clock,
  ) {}

  // #region claim
  /**
   * Marks the reminders of tomorrow as sent and returns them. SKIP LOCKED lets a second instance take other rows
   * instead of waiting. The version changes too, so a copy loaded earlier cannot write the old value back.
   */
  async claimForTomorrow(): Promise<Reminder[]> {
    const tomorrow = this.calendar.today().add({ days: 1 });
    const [reminders] = await this.dataSource.query<[Reminder[], number]>(
      `UPDATE appointment a
       SET reminded_at = $1, version = a.version + 1
       FROM time_slot s, account p
       WHERE s.id = a.slot_id
         AND p.id = a.patient_id
         AND a.id IN (
             SELECT due.id
             FROM appointment due
             JOIN time_slot due_slot ON due_slot.id = due.slot_id
             WHERE due.status = 'BOOKED'
               AND due.reminded_at IS NULL
               AND due_slot.starts_at >= $2
               AND due_slot.starts_at < $3
             ORDER BY due_slot.starts_at
             LIMIT $4
             FOR UPDATE OF due SKIP LOCKED)
       RETURNING a.id AS "appointmentId", a.version, p.email, s.starts_at AS "startsAt"`,
      [this.clock.now(), this.calendar.startOf(tomorrow), this.calendar.startOf(tomorrow.add({ days: 1 })), BATCH_SIZE],
    );
    return reminders;
  }
  // #endregion claim

  /** Gives a failed reminder back to the next run, unless the appointment changed in the meantime. */
  async release({ appointmentId, version }: Reminder): Promise<void> {
    await this.dataSource.query(
      'UPDATE appointment SET reminded_at = NULL, version = version + 1 WHERE id = $1 AND version = $2',
      [appointmentId, version],
    );
  }
}
