import { z } from 'zod';
import { dayParam, IdParam, instantField } from '../common/fields.ts';

export const SlotRequest = z.object({
  startsAt: instantField('Start time is required, in ISO 8601 form with a time zone'),
  endsAt: instantField('End time is required, in ISO 8601 form with a time zone'),
});

export type SlotRequest = z.infer<typeof SlotRequest>;

export const FreeSlotQuery = z.object({ doctorId: IdParam, date: dayParam });

export type FreeSlotQuery = z.infer<typeof FreeSlotQuery>;
