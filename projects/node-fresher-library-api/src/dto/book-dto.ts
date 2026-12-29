import { z } from 'zod';
import type { Book } from '../domain/book.ts';
import { requiredText } from './fields.ts';
import { PageQuery } from './page.ts';

export const BookRequest = z.object({
  isbn: z.string('ISBN is required').regex(/^\d{13}$/, 'ISBN must have exactly 13 digits'),
  title: requiredText('Title', 200),
  author: requiredText('Author', 120),
  totalCopies: z
    .number('Number of copies is required')
    .int('Number of copies must be a whole number')
    .min(1, 'At least 1 copy')
    .max(1000, 'At most 1000 copies'),
});
export type BookRequest = z.infer<typeof BookRequest>;

export const BookQuery = PageQuery.extend({ keyword: z.string().default('') });
export type BookQuery = z.infer<typeof BookQuery>;

export interface BookResponse {
  id: number;
  isbn: string;
  title: string;
  author: string;
  totalCopies: number;
  availableCopies: number;
}

export function toBookResponse(book: Book, borrowedCopies: number): BookResponse {
  return {
    id: book.id,
    isbn: book.isbn,
    title: book.title,
    author: book.author,
    totalCopies: book.totalCopies,
    availableCopies: book.totalCopies - borrowedCopies,
  };
}
