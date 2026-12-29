import { z } from 'zod';

const Order = z.object({
  drink: z.string('Drink name is required'),
  cups: z.int('Cups must be a whole number').min(1, 'At least 1 cup').max(10, 'At most 10 cups'),
  note: z.string().trim().max(50, 'Note is too long').optional(),
});
type Order = z.infer<typeof Order>; // { drink: string; cups: number; note?: string }

const result = Order.safeParse({ cups: 0 });
if (result.success) {
  console.log(result.data);
} else {
  console.log(result.error.issues.map((issue) => [issue.path[0], issue.message]));
}
