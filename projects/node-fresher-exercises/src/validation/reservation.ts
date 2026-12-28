import { z } from 'zod';

const HOUR_MS = 60 * 60 * 1000;
const MAX_HOURS = 3;

export const ReservationRequest = z
  .object({
    phone: z.string('Số điện thoại là bắt buộc').regex(/^0\d{9}$/, 'Số điện thoại gồm 10 chữ số, bắt đầu bằng 0'),
    guests: z.int('Số khách phải là số nguyên').min(1, 'Tối thiểu 1 khách').max(20, 'Tối đa 20 khách'),
    startsAt: z.iso.datetime({ offset: true, abort: true, error: 'Giờ bắt đầu không hợp lệ' }).pipe(z.coerce.date()),
    endsAt: z.iso.datetime({ offset: true, abort: true, error: 'Giờ kết thúc không hợp lệ' }).pipe(z.coerce.date()),
    note: z.string().trim().max(200, 'Ghi chú tối đa 200 ký tự').optional(),
  })
  .refine(({ startsAt, endsAt }) => endsAt > startsAt, {
    path: ['endsAt'],
    error: 'Giờ kết thúc phải sau giờ bắt đầu',
  })
  .refine(({ startsAt, endsAt }) => endsAt.getTime() - startsAt.getTime() <= MAX_HOURS * HOUR_MS, {
    path: ['endsAt'],
    error: `Mỗi lần đặt tối đa ${MAX_HOURS} giờ`,
  });

export type ReservationRequest = z.infer<typeof ReservationRequest>;
