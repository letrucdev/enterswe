import { z } from 'zod';

const Order = z.object({ drink: z.string(), cups: z.int() });

console.log(Order.parse({ drink: 'Đen đá', cups: 2, isVip: true }));
