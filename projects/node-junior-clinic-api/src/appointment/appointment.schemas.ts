import { z } from 'zod';
import { dayParam, pageParams, textField } from '../common/fields.ts';
import { Appointment, APPOINTMENT_STATUSES } from './appointment.entity.ts';

export const BookingRequest = z.object({
  slotId: z.int('Time slot is required'),
  reason: textField('Reason is required', Appointment.REASON_MAX, 'Reason is too long'),
});

export type BookingRequest = z.infer<typeof BookingRequest>;

export const MoveRequest = z.object({ slotId: z.int('New time slot is required') });

export type MoveRequest = z.infer<typeof MoveRequest>;

export const ResultRequest = z.object({
  resultNote: textField('Result is required', Appointment.RESULT_NOTE_MAX, 'Result is too long'),
});

export type ResultRequest = z.infer<typeof ResultRequest>;

/** Days are days at the clinic, and `to` is included. */
export const AppointmentQuery = z.object({
  status: z.enum(APPOINTMENT_STATUSES, 'Status is not valid').optional(),
  from: dayParam.optional(),
  to: dayParam.optional(),
  ...pageParams,
});

export type AppointmentQuery = z.infer<typeof AppointmentQuery>;
