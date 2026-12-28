import { IsNull, LessThan, type DataSource, type EntityManager } from 'typeorm';
import type { Clock } from '../clock.ts';
import type { LoanPolicy } from '../config.ts';
import { Book } from '../domain/book.ts';
import { Loan } from '../domain/loan.ts';
import { Member } from '../domain/member.ts';
import { toLoanResponse, type LoanQuery, type LoanRequest, type LoanResponse } from '../dto/loan-dto.ts';
import { toPageResponse, type PageResponse } from '../dto/page.ts';
import { BusinessError } from '../error/business-error.ts';

export class LoanService {
  private readonly dataSource: DataSource;
  private readonly policy: LoanPolicy;
  private readonly clock: Clock;

  constructor(dataSource: DataSource, policy: LoanPolicy, clock: Clock) {
    this.dataSource = dataSource;
    this.policy = policy;
    this.clock = clock;
  }

  // #region borrow
  async borrow({ memberId, bookId }: LoanRequest): Promise<LoanResponse> {
    return this.dataSource.transaction(async (manager) => {
      // Always lock the member before the book: one fixed order prevents deadlocks.
      const member = await manager.findOne(Member, { where: { id: memberId }, lock: { mode: 'pessimistic_write' } });
      if (!member) {
        throw new BusinessError('MEMBER_NOT_FOUND');
      }
      const book = await manager.findOne(Book, { where: { id: bookId }, lock: { mode: 'pessimistic_write' } });
      if (!book) {
        throw new BusinessError('BOOK_NOT_FOUND');
      }

      const now = this.clock();
      await this.requireMemberCanBorrow(manager, member, book, now);
      await requireCopyAvailable(manager, book);

      const loan = await manager.save(Loan.open(book, member, now, this.policy.periodDays));
      return toLoanResponse(loan, now);
    });
  }
  // #endregion borrow

  // #region return-and-search
  async returnBook(loanId: number): Promise<LoanResponse> {
    return this.dataSource.transaction(async (manager) => {
      const loan = await manager.findOne(Loan, {
        where: { id: loanId },
        relations: { book: true, member: true },
        // Locks only the loan, so a loan cannot be returned twice at the same time.
        lock: { mode: 'pessimistic_write', tables: ['loan'] },
      });
      if (!loan) {
        throw new BusinessError('LOAN_NOT_FOUND');
      }
      if (loan.isReturned()) {
        throw new BusinessError('LOAN_ALREADY_RETURNED');
      }
      const now = this.clock();
      loan.returnAt(now);
      return toLoanResponse(await manager.save(loan), now);
    });
  }

  async search(query: LoanQuery): Promise<PageResponse<LoanResponse>> {
    const now = this.clock();
    const [loans, totalItems] = await this.dataSource.getRepository(Loan).findAndCount({
      where: {
        ...(query.memberId !== undefined && { member: { id: query.memberId } }),
        ...(query.overdue && { returnedAt: IsNull(), dueAt: LessThan(now) }),
      },
      relations: { book: true, member: true },
      order: { borrowedAt: 'DESC', id: 'DESC' },
      skip: query.page * query.size,
      take: query.size,
    });
    return toPageResponse(loans.map((loan) => toLoanResponse(loan, now)), totalItems, query);
  }
  // #endregion return-and-search

  private async requireMemberCanBorrow(manager: EntityManager, member: Member, book: Book, now: Date): Promise<void> {
    if (member.isLocked()) {
      throw new BusinessError('MEMBER_LOCKED');
    }
    const open = { member: { id: member.id }, returnedAt: IsNull() };
    if (await manager.existsBy(Loan, { ...open, dueAt: LessThan(now) })) {
      throw new BusinessError('MEMBER_HAS_OVERDUE');
    }
    if ((await manager.countBy(Loan, open)) >= this.policy.maxOpenLoans) {
      throw new BusinessError('LOAN_LIMIT_REACHED');
    }
    if (await manager.existsBy(Loan, { ...open, book: { id: book.id } })) {
      throw new BusinessError('BOOK_ALREADY_BORROWED');
    }
  }
}

async function requireCopyAvailable(manager: EntityManager, book: Book): Promise<void> {
  const borrowed = await manager.countBy(Loan, { book: { id: book.id }, returnedAt: IsNull() });
  if (borrowed >= book.totalCopies) {
    throw new BusinessError('BOOK_UNAVAILABLE');
  }
}
