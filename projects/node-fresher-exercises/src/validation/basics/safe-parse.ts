import { z } from 'zod';

const Order = z.object({
  drink: z.string('Thiếu tên món'),
  cups: z.int('Số ly phải là số nguyên').min(1, 'Tối thiểu 1 ly').max(10, 'Tối đa 10 ly'),
  note: z.string().trim().max(50, 'Ghi chú quá dài').optional(),
});
type Order = z.infer<typeof Order>; // { drink: string; cups: number; note?: string }

const result = Order.safeParse({ cups: 0 });
if (result.success) {
  console.log(result.data);
} else {
  console.log(result.error.issues.map((issue) => [issue.path[0], issue.message]));
}
