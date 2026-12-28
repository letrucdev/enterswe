import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Book } from './book.ts';
import { Member } from './member.ts';

const DAY_MS = 24 * 60 * 60 * 1000;

@Entity('loan')
export class Loan {
  @PrimaryGeneratedColumn('identity', { type: 'bigint' })
  id!: number;

  @ManyToOne(() => Book, { nullable: false })
  @JoinColumn({ name: 'book_id' })
  book!: Book;

  @ManyToOne(() => Member, { nullable: false })
  @JoinColumn({ name: 'member_id' })
  member!: Member;

  @Column({ name: 'borrowed_at', type: 'timestamptz' })
  borrowedAt!: Date;

  @Column({ name: 'due_at', type: 'timestamptz' })
  dueAt!: Date;

  @Column({ name: 'returned_at', type: 'timestamptz', nullable: true })
  returnedAt: Date | null = null;

  // TypeORM calls the constructor without arguments, so new loans start here.
  static open(book: Book, member: Member, borrowedAt: Date, periodDays: number): Loan {
    const loan = new Loan();
    loan.book = book;
    loan.member = member;
    loan.borrowedAt = borrowedAt;
    loan.dueAt = new Date(borrowedAt.getTime() + periodDays * DAY_MS);
    return loan;
  }

  returnAt(when: Date): void {
    if (this.isReturned()) {
      throw new Error('Loan is already returned');
    }
    this.returnedAt = when;
  }

  isReturned(): boolean {
    return this.returnedAt !== null;
  }

  isOverdue(now: Date): boolean {
    return !this.isReturned() && this.dueAt < now;
  }
}
