import type { Repository, SelectQueryBuilder } from 'typeorm';
import type { Caller } from '../auth/caller.ts';
import type { Appointment } from './appointment.entity.ts';

/** BR-11 in one place. Every read and every change of an appointment starts from this query. */
export function visibleAppointments(
  appointments: Repository<Appointment>,
  caller: Caller,
): SelectQueryBuilder<Appointment> {
  const query = appointments
    .createQueryBuilder('appointment')
    .innerJoinAndSelect('appointment.slot', 'slot')
    .innerJoinAndSelect('slot.doctor', 'doctor')
    .innerJoinAndSelect('appointment.patient', 'patient');
  switch (caller.role) {
    case 'PATIENT':
      return query.where('patient.id = :callerId', { callerId: caller.id });
    case 'DOCTOR':
      return query.where('doctor.id = :callerId', { callerId: caller.id });
    case 'RECEPTIONIST':
      return query;
    default:
      throw new Error(`Unknown role: ${String(caller.role satisfies never)}`);
  }
}
