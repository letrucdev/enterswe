import { z } from 'zod';

const Order = z.object({ drink: z.string(), cups: z.int() });

console.log(Order.parse({ drink: 'Iced black coffee', cups: 2, isVip: true }));
