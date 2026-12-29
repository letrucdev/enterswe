import { z } from 'zod';

// At most 15 digits, so the value always fits a JavaScript number exactly.
const WHOLE_NUMBER = /^\d{1,15}$/;

/** Text that must contain more than spaces. */
export const requiredText = (label: string, maxLength: number) =>
  z
    .string(`${label} is required`)
    .refine((value) => value.trim() !== '', `${label} is required`)
    .max(maxLength, `${label} can have at most ${maxLength} characters`);

/** A whole number in the URL, where every value arrives as text. */
export const numberParam = z.string().regex(WHOLE_NUMBER, 'Must be a whole number, 0 or more').transform(Number);

export const IdParams = z.object({ id: numberParam });
