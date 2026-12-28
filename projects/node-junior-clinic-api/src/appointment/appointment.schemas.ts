import { z } from 'zod';
import { dayParam, pageParams, textField } from '../common/fields.ts';
import { Appointment, APPOINTMENT_STATUSES } from './appointment.entity.ts';

export const BookingRequest = z.object({
  slotId: z.int('Khung giờ là bắt buộc'),
  reason: textField('Lý do khám là bắt buộc', Appointment.REASON_MAX, 'Lý do khám quá dài'),
});

export type BookingRequest = z.infer<typeof BookingRequest>;

export const MoveRequest = z.object({ slotId: z.int('Khung giờ mới là bắt buộc') });

export type MoveRequest = z.infer<typeof MoveRequest>;

export const ResultRequest = z.object({
  resultNote: textField('Kết quả khám là bắt buộc', Appointment.RESULT_NOTE_MAX, 'Kết quả khám quá dài'),
});

export type ResultRequest = z.infer<typeof ResultRequest>;

/** Days are days at the clinic, and `to` is included. */
export const AppointmentQuery = z.object({
  status: z.enum(APPOINTMENT_STATUSES, 'Trạng thái không hợp lệ').optional(),
  from: dayParam.optional(),
  to: dayParam.optional(),
  ...pageParams,
});

export type AppointmentQuery = z.infer<typeof AppointmentQuery>;
