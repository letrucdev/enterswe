import { expect, test } from 'vitest';
import { ReservationRequest } from '../../src/validation/reservation.ts';

const valid = {
  phone: '0912345678',
  guests: 4,
  startsAt: '2026-03-01T18:00:00+07:00',
  endsAt: '2026-03-01T20:00:00+07:00',
};

test('turns the text into typed values and drops unknown fields', () => {
  expect(ReservationRequest.parse({ ...valid, note: '  near the window ', isVip: true })).toEqual({
    phone: '0912345678',
    guests: 4,
    startsAt: new Date('2026-03-01T11:00:00Z'),
    endsAt: new Date('2026-03-01T13:00:00Z'),
    note: 'near the window',
  });
});

test.each([
  ['phone', { phone: '12345' }],
  ['guests', { guests: 0 }],
  ['guests', { guests: '4' }],
  ['startsAt', { startsAt: 'tomorrow evening' }],
  ['endsAt', { endsAt: valid.startsAt }],
  ['endsAt', { endsAt: '2026-03-01T21:00:01+07:00' }],
])('reports %s for %j', (field, change) => {
  const { error } = ReservationRequest.safeParse({ ...valid, ...change });
  expect(error?.issues.map((issue) => issue.path[0])).toEqual([field]);
});
