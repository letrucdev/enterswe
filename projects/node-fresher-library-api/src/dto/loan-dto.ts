import { z } from 'zod';
import type { Loan } from '../domain/loan.ts';
import { numberParam } from './fields.ts';
import { PageQuery } from './page.ts';

export const LoanRequest = z.object({
  memberId: z.int('Mã bạn đọc là bắt buộc'),
  bookId: z.int('Mã sách là bắt buộc'),
});
export type LoanRequest = z.infer<typeof LoanRequest>;

export const LoanQuery = PageQuery.extend({
  memberId: numberParam.optional(),
  overdue: z
    .enum(['true', 'false'], 'Phải là true hoặc false')
    .default('false')
    .transform((value) => value === 'true'),
});
export type LoanQuery = z.infer<typeof LoanQuery>;

export interface LoanResponse {
  id: number;
  bookId: number;
  bookTitle: string;
  memberId: number;
  memberName: string;
  borrowedAt: Date;
  dueAt: Date;
  returnedAt: Date | null;
  overdue: boolean;
}

export function toLoanResponse(loan: Loan, now: Date): LoanResponse {
  return {
    id: loan.id,
    bookId: loan.book.id,
    bookTitle: loan.book.title,
    memberId: loan.member.id,
    memberName: loan.member.fullName,
    borrowedAt: loan.borrowedAt,
    dueAt: loan.dueAt,
    returnedAt: loan.returnedAt,
    overdue: loan.isOverdue(now),
  };
}
