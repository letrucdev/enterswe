import { z } from 'zod';

const MAX_PAGE_SIZE = 50;
const DEFAULT_PAGE_SIZE = 20;

/** Text that is not blank. PostgreSQL cannot store the NUL character. */
export const textField = (required: string, max: number, tooLong: string) =>
  z
    .string(required)
    .refine((text) => text.trim() !== '' && !text.includes('\0'), required)
    .max(max, tooLong);

/** URL parameters arrive as text. Fifteen digits stay exact in a JavaScript number. */
const WHOLE_NUMBER_RULE = 'Phải là số nguyên không âm';
export const wholeNumber = z.string(WHOLE_NUMBER_RULE).regex(/^\d{1,15}$/, WHOLE_NUMBER_RULE).transform(Number);

export const IdParam = wholeNumber;

export const sizeParam = wholeNumber
  .pipe(z.number().min(1, 'Tối thiểu 1').max(MAX_PAGE_SIZE, `Tối đa ${MAX_PAGE_SIZE}`))
  .default(DEFAULT_PAGE_SIZE);

export const instantField = (required: string) =>
  z.iso.datetime({ offset: true, error: required }).transform((text) => new Date(text));

export const moneyField = ({ min, max, step }: { min: number; max: number; step: number }) => {
  const rule = `Phải là bội số của ${format(step)} đồng, từ ${format(min)} đến ${format(max)} đồng`;
  return z.int(rule).min(min, rule).max(max, rule).multipleOf(step, rule);
};

const format = (amount: number) => amount.toLocaleString('vi-VN');
