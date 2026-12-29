import { beforeEach, expect, test } from 'vitest';
import { Account } from '../../src/account/account.entity.ts';
import { Appointment } from '../../src/appointment/appointment.entity.ts';
import { TimeSlot } from '../../src/slot/time-slot.entity.ts';

const startsAt = new Date('2027-03-02T02:00:00Z');
const exactly12HoursBefore = new Date('2027-03-01T14:00:00Z');
const oneMsLater = (time: Date) => new Date(time.getTime() + 1);
const oneMsBefore = (time: Date) => new Date(time.getTime() - 1);

let appointment: Appointment;

beforeEach(() => {
  appointment = Appointment.book(Object.assign(new TimeSlot(), { id: 1, startsAt }), new Account(), 'Headache');
});

test('BR-08: a patient cancels until exactly 12 hours before', () => {
  appointment.cancelByPatient(exactly12HoursBefore);
  expect(appointment.status).toBe('CANCELLED');
});

test('BR-08: a patient cannot cancel later, a receptionist can', () => {
  expect(() => appointment.cancelByPatient(oneMsLater(exactly12HoursBefore))).toThrow(
    expect.objectContaining({ code: 'CANCEL_TOO_LATE' }),
  );
  appointment.cancelByReceptionist();
  expect(appointment.status).toBe('CANCELLED');
});

test('BR-10: a result is recorded only after the start', () => {
  expect(() => appointment.complete('Healthy', oneMsBefore(startsAt))).toThrow(
    expect.objectContaining({ code: 'APPOINTMENT_NOT_STARTED' }),
  );
  appointment.complete('Healthy', startsAt);
  expect(appointment).toMatchObject({ status: 'COMPLETED', resultNote: 'Healthy' });
});

test('BR-09: a closed appointment does not change', () => {
  appointment.cancelByReceptionist();
  const closed = expect.objectContaining({ code: 'APPOINTMENT_CLOSED' }) as Error;
  expect(() => appointment.cancelByReceptionist()).toThrow(closed);
  expect(() => appointment.cancelByPatient(exactly12HoursBefore)).toThrow(closed);
  expect(() => appointment.moveTo(new TimeSlot())).toThrow(closed);
  expect(() => appointment.complete('Healthy', startsAt)).toThrow(closed);
});
