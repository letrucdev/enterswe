import { z } from 'zod';

const Shift = z
  .object({ open: z.int(), close: z.int() })
  .refine((shift) => shift.close > shift.open, { path: ['close'], error: 'Đóng cửa phải sau mở cửa' });

console.log(Shift.safeParse({ open: 7, close: 22 }).success);
console.log(Shift.safeParse({ open: 22, close: 7 }).error?.issues[0]?.message);
