import { z } from 'zod';
import { numberParam } from './fields.ts';

const DEFAULT_SIZE = 20;
const MAX_SIZE = 50;

export const PageQuery = z.object({
  page: numberParam.default(0),
  size: numberParam.pipe(z.number().min(1, 'Tối thiểu 1').max(MAX_SIZE, `Tối đa ${MAX_SIZE}`)).default(DEFAULT_SIZE),
});
export type PageQuery = z.infer<typeof PageQuery>;

// #region page-response
export interface PageResponse<T> {
  items: T[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

export function toPageResponse<T>(items: T[], totalItems: number, { page, size }: PageQuery): PageResponse<T> {
  return { items, page, size, totalItems, totalPages: Math.ceil(totalItems / size) };
}
// #endregion page-response
