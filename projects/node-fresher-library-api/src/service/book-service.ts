import { IsNull, Not, type DataSource, type EntityManager } from 'typeorm';
import { Book } from '../domain/book.ts';
import { Loan } from '../domain/loan.ts';
import { toBookResponse, type BookQuery, type BookRequest, type BookResponse } from '../dto/book-dto.ts';
import { toPageResponse, type PageResponse } from '../dto/page.ts';
import { BusinessError } from '../error/business-error.ts';

export class BookService {
  private readonly dataSource: DataSource;

  constructor(dataSource: DataSource) {
    this.dataSource = dataSource;
  }

  async create(request: BookRequest): Promise<BookResponse> {
    const books = this.dataSource.getRepository(Book);
    if (await books.existsBy({ isbn: request.isbn })) {
      throw new BusinessError('ISBN_EXISTS');
    }
    return toBookResponse(await books.save(books.create(request)), 0);
  }

  async update(id: number, request: BookRequest): Promise<BookResponse> {
    return this.dataSource.transaction(async (manager) => {
      // The lock keeps the number of borrowed copies still while it is compared.
      const book = await manager.findOne(Book, { where: { id }, lock: { mode: 'pessimistic_write' } });
      if (!book) {
        throw new BusinessError('BOOK_NOT_FOUND');
      }
      if (await manager.existsBy(Book, { isbn: request.isbn, id: Not(id) })) {
        throw new BusinessError('ISBN_EXISTS');
      }
      const borrowed = await countBorrowed(manager, id);
      if (request.totalCopies < borrowed) {
        throw new BusinessError('COPIES_BELOW_BORROWED');
      }
      return toBookResponse(await manager.save(Object.assign(book, request)), borrowed);
    });
  }

  async get(id: number): Promise<BookResponse> {
    const { manager } = this.dataSource;
    const book = await manager.findOneBy(Book, { id });
    if (!book) {
      throw new BusinessError('BOOK_NOT_FOUND');
    }
    return toBookResponse(book, await countBorrowed(manager, id));
  }

  // #region search
  async search(query: BookQuery): Promise<PageResponse<BookResponse>> {
    const found = this.dataSource
      .getRepository(Book)
      .createQueryBuilder('book')
      // strpos, unlike LIKE, treats % and _ in the keyword as ordinary characters.
      .where('strpos(lower(book.title), lower(:keyword)) > 0 OR strpos(lower(book.author), lower(:keyword)) > 0', {
        keyword: query.keyword.trim(),
      });
    const totalItems = await found.getCount();

    // One query returns the page with its borrowed copies, instead of one count per book.
    const { entities, raw } = await found
      .leftJoin(Loan, 'loan', 'loan.book_id = book.id AND loan.returned_at IS NULL')
      .addSelect('count(loan.id)', 'borrowed')
      .groupBy('book.id')
      .orderBy('book.title')
      .addOrderBy('book.id')
      .offset(query.page * query.size)
      .limit(query.size)
      .getRawAndEntities<{ borrowed: number }>();
    const items = entities.map((book, index) => toBookResponse(book, raw[index]?.borrowed ?? 0));
    return toPageResponse(items, totalItems, query);
  }
  // #endregion search
}

function countBorrowed(manager: EntityManager, bookId: number): Promise<number> {
  return manager.countBy(Loan, { book: { id: bookId }, returnedAt: IsNull() });
}
