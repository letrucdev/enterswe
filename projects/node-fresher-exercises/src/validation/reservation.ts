import { z } from 'zod';

const HOUR_MS = 60 * 60 * 1000;
const MAX_HOURS = 3;

export const ReservationRequest = z
  .object({
    phone: z.string('Phone number is required').regex(/^0\d{9}$/, 'Phone number must have 10 digits and start with 0'),
    guests: z.int('Number of guests must be a whole number').min(1, 'At least 1 guest').max(20, 'At most 20 guests'),
    startsAt: z.iso.datetime({ offset: true, abort: true, error: 'Start time is not valid' }).pipe(z.coerce.date()),
    endsAt: z.iso.datetime({ offset: true, abort: true, error: 'End time is not valid' }).pipe(z.coerce.date()),
    note: z.string().trim().max(200, 'Note can have at most 200 characters').optional(),
  })
  .refine(({ startsAt, endsAt }) => endsAt > startsAt, {
    path: ['endsAt'],
    error: 'End time must be after start time',
  })
  .refine(({ startsAt, endsAt }) => endsAt.getTime() - startsAt.getTime() <= MAX_HOURS * HOUR_MS, {
    path: ['endsAt'],
    error: `One booking can last at most ${MAX_HOURS} hours`,
  });

export type ReservationRequest = z.infer<typeof ReservationRequest>;
