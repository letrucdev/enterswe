import { describe, expect, test } from 'vitest';
import { Period } from '../../src/reservation/period.ts';
import { Reservation } from '../../src/reservation/reservation.ts';

const at = (time: string) => new Date(`2026-12-20T${time}:00+07:00`);
const TABLE = { id: 7, seats: 4 };
const book = () => Reservation.book(TABLE, 4, at('19:00'), at('10:00'));

test('refuses more guests than seats, and a time that has passed', () => {
  expect(() => Reservation.book(TABLE, 5, at('19:00'), at('10:00'))).toThrow('TABLE_TOO_SMALL');
  expect(() => Reservation.book(TABLE, 2, at('10:00'), at('10:00'))).toThrow('TIME_IN_THE_PAST');
});

test('can be cancelled up to exactly two hours before', () => {
  const inTime = book();
  inTime.cancel(at('17:00'));
  expect(inTime.status).toBe('CANCELLED');
  expect(() => book().cancel(at('17:01'))).toThrow('TOO_LATE_TO_CANCEL');
});

test('guests can sit down from fifteen minutes before', () => {
  expect(() => book().seat(at('18:44'))).toThrow('TOO_EARLY');
  const seated = book();
  seated.seat(at('18:45'));
  expect(() => seated.cancel(at('12:00'))).toThrow('NOT_BOOKED');
});

test('the table is given away fifteen minutes after, not before', () => {
  const empty = book();
  expect(() => empty.giveAway(at('19:14'))).toThrow('TOO_EARLY');
  empty.giveAway(at('19:15'));
  expect(empty.status).toBe('NO_SHOW');
  expect(empty.blocks(new Period(at('19:30'), 90))).toBe(false);
});

describe('a booked table', () => {
  test.each([
    ['17:30', false],
    ['17:31', true],
    ['20:29', true],
    ['20:30', false],
  ])('at %s: blocked %s', (start, blocked) => {
    expect(book().blocks(new Period(at(start), 90))).toBe(blocked);
  });
});
