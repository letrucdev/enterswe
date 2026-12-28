import type { ObjectLiteral, SelectQueryBuilder } from 'typeorm';
import { z } from 'zod';
import { sizeParam, wholeNumber } from './fields.ts';

export interface Page<T> {
  items: T[];
  /** Null on the last page. */
  next: string | null;
}

/** Lists that show the newest first use the id of the last row as their cursor. */
export const NewestFirstQuery = z.object({ cursor: wholeNumber.optional(), size: sizeParam });

export type NewestFirstQuery = z.infer<typeof NewestFirstQuery>;

// #region cut
/** Asks for one row more than the page holds: that row tells whether another page follows. */
export function cutPage<Row, T>(rows: Row[], size: number, map: (row: Row) => T, cursorOf: (row: Row) => string): Page<T> {
  const items = rows.slice(0, size);
  const last = items.at(-1);
  return { items: items.map(map), next: rows.length > size && last ? cursorOf(last) : null };
}
// #endregion cut

export async function newestFirst<Row extends ObjectLiteral & { id: number }, T>(
  query: SelectQueryBuilder<Row>,
  { cursor, size }: NewestFirstQuery,
  map: (row: Row) => T,
): Promise<Page<T>> {
  if (cursor !== undefined) {
    query.andWhere(`${query.alias}.id < :cursor`, { cursor });
  }
  const rows = await query
    .orderBy(`${query.alias}.id`, 'DESC')
    .take(size + 1)
    .getMany();
  return cutPage(rows, size, map, ({ id }) => String(id));
}
