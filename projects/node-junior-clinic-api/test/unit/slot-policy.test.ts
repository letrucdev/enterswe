import { expect, test } from 'vitest';
import { ClinicCalendar } from '../../src/common/clinic-calendar.ts';
import { SlotPolicy } from '../../src/slot/slot-policy.ts';

/** 08:00 on 1 March at the clinic. */
const clock = { now: () => new Date('2027-03-01T01:00:00Z') };
const policy = new SlotPolicy(new ClinicCalendar(clock), clock);

test.each([
  ['2027-03-02T00:00:00Z', '2027-03-02T00:30:00Z', true, '07:00 at the clinic'],
  ['2027-03-01T23:30:00Z', '2027-03-02T00:00:00Z', false, '06:30 at the clinic'],
  ['2027-03-02T11:30:00Z', '2027-03-02T12:00:00Z', true, 'ends at closing time'],
  ['2027-03-02T11:45:00Z', '2027-03-02T12:15:00Z', false, 'ends after closing time'],
  ['2027-03-02T02:00:00Z', '2027-03-02T02:15:00Z', true, 'the shortest allowed'],
  ['2027-03-02T02:00:00Z', '2027-03-02T02:14:00Z', false, 'too short'],
  ['2027-03-02T02:00:00Z', '2027-03-02T03:00:00Z', true, 'the longest allowed'],
  ['2027-03-02T02:00:00Z', '2027-03-02T03:01:00Z', false, 'too long'],
  ['2027-03-02T03:00:00Z', '2027-03-02T02:00:00Z', false, 'ends before it starts'],
  ['2027-03-01T01:00:00Z', '2027-03-01T01:30:00Z', false, 'starts right now'],
])('BR-04: %s to %s is %s, %s', (startsAt, endsAt, allowed) => {
  expect(policy.allows(new Date(startsAt), new Date(endsAt))).toBe(allowed);
});
