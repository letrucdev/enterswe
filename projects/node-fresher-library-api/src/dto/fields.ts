import { z } from 'zod';

// At most 15 digits, so the value always fits a JavaScript number exactly.
const WHOLE_NUMBER = /^\d{1,15}$/;

/** Text that must contain more than spaces. */
export const requiredText = (label: string, maxLength: number) =>
  z
    .string(`${label} là bắt buộc`)
    .refine((value) => value.trim() !== '', `${label} là bắt buộc`)
    .max(maxLength, `${label} tối đa ${maxLength} ký tự`);

/** A whole number in the URL, where every value arrives as text. */
export const numberParam = z.string().regex(WHOLE_NUMBER, 'Phải là số nguyên không âm').transform(Number);

export const IdParams = z.object({ id: numberParam });
