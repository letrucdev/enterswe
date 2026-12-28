import { z } from 'zod';
import type { Book } from '../domain/book.ts';
import { requiredText } from './fields.ts';
import { PageQuery } from './page.ts';

export const BookRequest = z.object({
  isbn: z.string('ISBN là bắt buộc').regex(/^\d{13}$/, 'ISBN phải gồm đúng 13 chữ số'),
  title: requiredText('Tên sách', 200),
  author: requiredText('Tác giả', 120),
  totalCopies: z
    .number('Số bản là bắt buộc')
    .int('Số bản phải là số nguyên')
    .min(1, 'Số bản tối thiểu là 1')
    .max(1000, 'Số bản tối đa là 1000'),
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
