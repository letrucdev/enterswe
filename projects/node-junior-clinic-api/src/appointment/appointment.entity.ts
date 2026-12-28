import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, VersionColumn } from 'typeorm';
import { Account } from '../account/account.entity.ts';
import { BusinessError } from '../error/business-error.ts';
import { TimeSlot } from '../slot/time-slot.entity.ts';

export const APPOINTMENT_STATUSES = ['BOOKED', 'CANCELLED', 'COMPLETED'] as const;

export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

const MIN_CANCEL_NOTICE_MS = 12 * 60 * 60 * 1000;

@Entity('appointment')
export class Appointment {
  static readonly REASON_MAX = 500;
  static readonly RESULT_NOTE_MAX = 2000;

  @PrimaryGeneratedColumn('identity', { type: 'bigint' })
  id!: number;

  @ManyToOne(() => TimeSlot, { nullable: false })
  @JoinColumn({ name: 'slot_id' })
  slot!: TimeSlot;

  @ManyToOne(() => Account, { nullable: false })
  @JoinColumn({ name: 'patient_id' })
  patient!: Account;

  @Column({ type: 'varchar', length: 10 })
  status!: AppointmentStatus;

  @Column({ type: 'varchar', length: Appointment.REASON_MAX })
  reason!: string;

  @Column({ name: 'result_note', type: 'varchar', length: Appointment.RESULT_NOTE_MAX, nullable: true })
  resultNote!: string | null;

  @Column({ name: 'reminded_at', type: 'timestamptz', nullable: true })
  remindedAt!: Date | null;

  @VersionColumn({ type: 'integer' })
  version!: number;

  static book(slot: TimeSlot, patient: Account, reason: string): Appointment {
    return Object.assign(new Appointment(), { slot, patient, reason, status: 'BOOKED', resultNote: null, remindedAt: null });
  }

  // #region rules
  /** BR-08 */
  cancelByPatient(now: Date): void {
    this.requireBooked();
    if (this.slot.startsAt.getTime() - now.getTime() < MIN_CANCEL_NOTICE_MS) {
      throw new BusinessError('CANCEL_TOO_LATE');
    }
    this.status = 'CANCELLED';
  }

  cancelByReceptionist(): void {
    this.requireBooked();
    this.status = 'CANCELLED';
  }

  moveTo(slot: TimeSlot): void {
    this.requireBooked();
    this.slot = slot;
    // BR-12: the patient was told the old time.
    this.remindedAt = null;
  }

  /** BR-10 */
  complete(note: string, now: Date): void {
    this.requireBooked();
    if (!this.slot.hasStarted(now)) {
      throw new BusinessError('APPOINTMENT_NOT_STARTED');
    }
    this.status = 'COMPLETED';
    this.resultNote = note;
  }

  /** BR-09 */
  requireBooked(): void {
    if (this.status !== 'BOOKED') {
      throw new BusinessError('APPOINTMENT_CLOSED');
    }
  }
  // #endregion rules
}
