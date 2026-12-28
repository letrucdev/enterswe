import { expect, test } from 'vitest';
import { Book } from '../../src/domain/book.ts';
import { Loan } from '../../src/domain/loan.ts';
import { Member } from '../../src/domain/member.ts';

const borrowedAt = new Date('2026-01-01T02:00:00Z');
const dueAt = new Date('2026-01-15T02:00:00Z');
const oneMsAfterDue = new Date(dueAt.getTime() + 1);

const openLoan = () => Loan.open(new Book(), new Member(), borrowedAt, 14);

test('BR-07: a loan is due exactly 14 days after it was borrowed', () => {
  expect(openLoan().dueAt).toEqual(dueAt);
});

test('a loan is overdue only after its due time', () => {
  expect(openLoan().isOverdue(dueAt)).toBe(false);
  expect(openLoan().isOverdue(oneMsAfterDue)).toBe(true);
});

test('a returned loan is never overdue', () => {
  const loan = openLoan();
  loan.returnAt(oneMsAfterDue);
  expect(loan.isOverdue(oneMsAfterDue)).toBe(false);
});

test('BR-08: a loan cannot be returned twice', () => {
  const loan = openLoan();
  loan.returnAt(dueAt);
  expect(() => loan.returnAt(oneMsAfterDue)).toThrow('already returned');
});
