import { z } from 'zod';
import { dayParam, IdParam, instantField } from '../common/fields.ts';

export const SlotRequest = z.object({
  startsAt: instantField('Giờ bắt đầu là bắt buộc, dạng ISO 8601 có múi giờ'),
  endsAt: instantField('Giờ kết thúc là bắt buộc, dạng ISO 8601 có múi giờ'),
});

export type SlotRequest = z.infer<typeof SlotRequest>;

export const FreeSlotQuery = z.object({ doctorId: IdParam, date: dayParam });

export type FreeSlotQuery = z.infer<typeof FreeSlotQuery>;
