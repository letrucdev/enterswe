export interface PageResponse<T> {
  items: T[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

export function toPage<T>(items: T[], totalItems: number, { page, size }: { page: number; size: number }): PageResponse<T> {
  return { items, page, size, totalItems, totalPages: Math.ceil(totalItems / size) };
}
