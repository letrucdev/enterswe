import { z } from 'zod';

const TableNumber = z.string().regex(/^\d+$/, 'Must be a number').transform(Number);
const PickupTime = z.iso.datetime({ offset: true }).pipe(z.coerce.date());

console.log(TableNumber.parse('12') + 1);
console.log(PickupTime.parse('2026-03-01T18:00:00+07:00'));
console.log(PickupTime.safeParse('18:00').success);
