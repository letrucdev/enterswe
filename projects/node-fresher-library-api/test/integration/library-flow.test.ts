import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import type { DataSource } from 'typeorm';
import { createApp } from '../../src/app.ts';
import { createDataSource } from '../../src/database/data-source.ts';
import type { BookResponse } from '../../src/dto/book-dto.ts';
import type { LoanResponse } from '../../src/dto/loan-dto.ts';
import type { MemberResponse } from '../../src/dto/member-dto.ts';
import { BookService } from '../../src/service/book-service.ts';
import { LoanService } from '../../src/service/loan-service.ts';
import { MemberService } from '../../src/service/member-service.ts';

// Needs PostgreSQL: run "docker compose up -d" first. Every test empties this database.
const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL ?? 'postgres://library:library@localhost:5432/library_test';
const START = new Date('2026-01-01T02:00:00Z');
const DAY_MS = 24 * 60 * 60 * 1000;

let dataSource: DataSource;
let api: ReturnType<typeof request>;
let now: Date;
let sequence = 0;

const daysAfterStart = (days: number) => new Date(START.getTime() + days * DAY_MS);

beforeAll(async () => {
  dataSource = await createDataSource(TEST_DATABASE_URL).initialize();
  api = request(
    createApp({
      books: new BookService(dataSource),
      members: new MemberService(dataSource),
      loans: new LoanService(dataSource, { maxOpenLoans: 3, periodDays: 14 }, () => now),
    }),
  );
});

afterAll(() => dataSource?.destroy());

beforeEach(async () => {
  now = START;
  await dataSource.query('TRUNCATE loan, book, member RESTART IDENTITY');
});

const newBook = (totalCopies = 1) => ({
  isbn: String(9780000000000 + ++sequence),
  title: 'Effective Java',
  author: 'Joshua Bloch',
  totalCopies,
});

async function createBook(change: Partial<ReturnType<typeof newBook>> = {}): Promise<BookResponse> {
  const response = await api.post('/api/books').send({ ...newBook(), ...change }).expect(201);
  return response.body as BookResponse;
}

async function createMember(): Promise<MemberResponse> {
  const body = { fullName: 'Reader', email: `reader${++sequence}@example.com` };
  return (await api.post('/api/members').send(body).expect(201)).body as MemberResponse;
}

const requestLoan = (memberId: number, bookId: number) => api.post('/api/loans').send({ memberId, bookId });

async function borrow(memberId: number, bookId: number): Promise<LoanResponse> {
  return (await requestLoan(memberId, bookId).expect(201)).body as LoanResponse;
}

async function availableCopies(bookId: number): Promise<number> {
  return ((await api.get(`/api/books/${bookId}`).expect(200)).body as BookResponse).availableCopies;
}

const setStatus = (memberId: number, status: string) => api.put(`/api/members/${memberId}/status`).send({ status });
const countLoans = () => dataSource.query<[{ count: number }]>('SELECT count(*) FROM loan').then(([row]) => row.count);

// #region waiting
/** Creates a loan in a transaction of its own, and commits it only once `send` is waiting for that transaction. */
async function requestDuringLoan(
  lockedTable: 'book' | 'member',
  { memberId, bookId }: { memberId: number; bookId: number },
  send: () => request.Test,
): Promise<request.Response> {
  const runner = dataSource.createQueryRunner();
  await runner.startTransaction();
  try {
    const lockedId = lockedTable === 'book' ? bookId : memberId;
    await runner.query(`SELECT id FROM ${lockedTable} WHERE id = $1 FOR UPDATE`, [lockedId]);
    await runner.query('INSERT INTO loan (member_id, book_id, borrowed_at, due_at) VALUES ($1, $2, $3, $4)', [
      memberId,
      bookId,
      START,
      daysAfterStart(14),
    ]);
    const response = send().then((result) => result);
    await vi.waitFor(async () => expect(await countWaitingQueries()).toBe(1), { timeout: 3000 });
    await runner.commitTransaction();
    return await response;
  } finally {
    if (runner.isTransactionActive) await runner.rollbackTransaction();
    await runner.release();
  }
}
// #endregion waiting

const countWaitingQueries = () =>
  dataSource
    .query<[{ count: number }]>(
      "SELECT count(*) FROM pg_stat_activity WHERE datname = current_database() AND wait_event_type = 'Lock'",
    )
    .then(([row]) => row.count);

describe('books', () => {
  test('BR-01: the ISBN is unique, also when a book is changed', async () => {
    const first = await createBook();
    const second = await createBook();

    const created = await api.post('/api/books').send({ ...newBook(), isbn: first.isbn });
    expect(created.status).toBe(409);
    expect(created.body).toMatchObject({ code: 'ISBN_EXISTS' });

    const updated = await api.put(`/api/books/${second.id}`).send({ ...newBook(), isbn: first.isbn });
    expect(updated.body).toMatchObject({ status: 409, code: 'ISBN_EXISTS' });

    // Its own ISBN is not a duplicate.
    await api.put(`/api/books/${first.id}`).send({ ...newBook(), isbn: first.isbn }).expect(200);
  });

  test('BR-02: total copies cannot drop below the borrowed copies', async () => {
    const book = await createBook({ totalCopies: 3 });
    await borrow((await createMember()).id, book.id);
    await borrow((await createMember()).id, book.id);

    const tooFew = await api.put(`/api/books/${book.id}`).send(newBook(1));
    expect(tooFew.body).toMatchObject({ status: 409, code: 'COPIES_BELOW_BORROWED' });

    const enough = await api.put(`/api/books/${book.id}`).send(newBook(2)).expect(200);
    expect(enough.body).toMatchObject({ id: book.id, totalCopies: 2, availableCopies: 0 });
  });

  test('UC-02: search matches title or author, ignores case, sorts by title and pages', async () => {
    await createBook({ title: 'Les Misérables', author: 'Victor Hugo' });
    await createBook({ title: 'Clean Code', author: 'Robert Martin' });
    await createBook({ title: 'Clean Architecture', author: 'Robert Martin' });
    const titles = async (query: Record<string, unknown>) => {
      const response = await api.get('/api/books').query(query).expect(200);
      return (response.body as { items: BookResponse[] }).items.map((book) => book.title);
    };

    expect(await titles({ keyword: 'MISÉRABLES' })).toEqual(['Les Misérables']);
    expect(await titles({ keyword: ' martin ' })).toEqual(['Clean Architecture', 'Clean Code']);
    expect(await titles({})).toHaveLength(3);
    expect(await titles({ keyword: '%' })).toEqual([]);

    const secondPage = await api.get('/api/books').query({ keyword: 'clean', page: 1, size: 1 });
    expect(secondPage.body).toMatchObject({ page: 1, size: 1, totalItems: 2, totalPages: 2 });
    expect((secondPage.body as { items: BookResponse[] }).items[0]?.title).toBe('Clean Code');
  });

  test('search shows the free copies of every book', async () => {
    const borrowed = await createBook({ title: 'A', totalCopies: 5 });
    for (const title of ['B', 'C', 'D']) await createBook({ title });
    await borrow((await createMember()).id, borrowed.id);
    await borrow((await createMember()).id, borrowed.id);

    const response = await api.get('/api/books').expect(200);

    expect((response.body as { items: BookResponse[] }).items.map((book) => book.availableCopies)).toEqual([3, 1, 1, 1]);
  });
});

describe('members', () => {
  test('BR-10: the email is unique without regard to case', async () => {
    const created = await api.post('/api/members').send({ fullName: 'Lan', email: 'Lan@Example.com' }).expect(201);
    expect(created.body).toEqual({ id: 1, fullName: 'Lan', email: 'lan@example.com', status: 'ACTIVE' });

    const duplicate = await api.post('/api/members').send({ fullName: 'Lan', email: 'LAN@example.com' });
    expect(duplicate.body).toMatchObject({ status: 409, code: 'EMAIL_EXISTS' });
  });

  test('member data is validated', async () => {
    const response = await api.post('/api/members').send({ fullName: '', email: 'lan' });
    expect(response.body).toMatchObject({
      status: 400,
      errors: { fullName: 'Full name is required', email: 'Email is not valid' },
    });
    await setStatus((await createMember()).id, 'GONE').expect(400);
  });

  test('UC-03: locking a member keeps the open loans', async () => {
    const member = await createMember();
    await borrow(member.id, (await createBook()).id);

    expect((await setStatus(member.id, 'LOCKED').expect(200)).body).toMatchObject({ status: 'LOCKED' });

    expect((await api.get(`/api/members/${member.id}`)).body).toMatchObject({ status: 'LOCKED' });
    const loans = await api.get('/api/loans').query({ memberId: member.id });
    expect(loans.body).toMatchObject({ totalItems: 1, items: [{ returnedAt: null }] });
  });
});

describe('borrowing', () => {
  test('AC-01: borrowing the only copy leaves none and sets the due time', async () => {
    const book = await createBook();
    const member = await createMember();

    const loan = await borrow(member.id, book.id);

    expect(loan).toEqual({
      id: 1,
      bookId: book.id,
      bookTitle: book.title,
      memberId: member.id,
      memberName: member.fullName,
      borrowedAt: START.toISOString(),
      dueAt: daysAfterStart(14).toISOString(),
      returnedAt: null,
      overdue: false,
    });
    expect(await availableCopies(book.id)).toBe(0);
  });

  test('AC-02: a book without free copies is refused and no loan is created', async () => {
    const book = await createBook();
    await borrow((await createMember()).id, book.id);

    const refused = await requestLoan((await createMember()).id, book.id);

    expect(refused.body).toMatchObject({ status: 409, code: 'BOOK_UNAVAILABLE' });
    expect(await countLoans()).toBe(1);
  });

  test('AC-03: a member holds at most three open loans', async () => {
    const member = await createMember();
    for (let i = 0; i < 3; i++) await borrow(member.id, (await createBook()).id);

    const refused = await requestLoan(member.id, (await createBook()).id);
    expect(refused.body).toMatchObject({ status: 409, code: 'LOAN_LIMIT_REACHED' });
  });

  test('AC-04: a member with an overdue loan is refused, from the first moment after the due time', async () => {
    const member = await createMember();
    await borrow(member.id, (await createBook()).id);

    now = daysAfterStart(14);
    await borrow(member.id, (await createBook()).id);

    now = new Date(now.getTime() + 1);
    const refused = await requestLoan(member.id, (await createBook()).id);
    expect(refused.body).toMatchObject({ status: 409, code: 'MEMBER_HAS_OVERDUE' });
  });

  test('BR-03 and BR-06: locked members and second copies are refused', async () => {
    const member = await createMember();
    const book = await createBook({ totalCopies: 2 });
    await borrow(member.id, book.id);
    expect((await requestLoan(member.id, book.id)).body).toMatchObject({ code: 'BOOK_ALREADY_BORROWED' });

    await setStatus(member.id, 'LOCKED');
    expect((await requestLoan(member.id, book.id)).body).toMatchObject({ code: 'MEMBER_LOCKED' });
  });

  test('the rules are checked in the order of the specification', async () => {
    const code = async (memberId: number, bookId: number) =>
      ((await requestLoan(memberId, bookId)).body as { code: string }).code;
    const member = await createMember();
    const loans: LoanResponse[] = [];
    for (let i = 0; i < 3; i++) loans.push(await borrow(member.id, (await createBook()).id));
    // From here on this one request breaks every rule from BR-03 to BR-09.
    const bookId = loans[0]!.bookId;
    now = daysAfterStart(20);
    await setStatus(member.id, 'LOCKED');

    expect(await code(999, 999)).toBe('MEMBER_NOT_FOUND');
    expect(await code(member.id, 999)).toBe('BOOK_NOT_FOUND');
    expect(await code(member.id, bookId)).toBe('MEMBER_LOCKED');
    await setStatus(member.id, 'ACTIVE');
    expect(await code(member.id, bookId)).toBe('MEMBER_HAS_OVERDUE');
    now = START;
    expect(await code(member.id, bookId)).toBe('LOAN_LIMIT_REACHED');
    await api.post(`/api/loans/${loans[1]!.id}/return`).expect(200);
    expect(await code(member.id, bookId)).toBe('BOOK_ALREADY_BORROWED');
    expect(await code((await createMember()).id, bookId)).toBe('BOOK_UNAVAILABLE');
  });

  test('AC-06: when two members want the last copy at once, one gets it', async () => {
    const book = await createBook();
    const members = [await createMember(), await createMember()];

    const responses = await Promise.all(members.map((member) => requestLoan(member.id, book.id)));

    expect(responses.map((response) => response.status).sort()).toEqual([201, 409]);
    expect(await countLoans()).toBe(1);
  });

  // Promise.all may run the requests one after the other and pass without any lock.
  // These two tests decide the order themselves, so they fail whenever the lock is missing.
  // #region ac06
  test('AC-06: a request waits for the running loan of the same book', async () => {
    const book = await createBook();
    const [first, second] = [await createMember(), await createMember()];

    const response = await requestDuringLoan('book', { memberId: first.id, bookId: book.id }, () =>
      requestLoan(second.id, book.id),
    );

    expect(response.body).toMatchObject({ status: 409, code: 'BOOK_UNAVAILABLE' });
  });
  // #endregion ac06

  test('BR-04: a request waits for the running loan of the same member', async () => {
    const member = await createMember();
    for (let i = 0; i < 2; i++) await borrow(member.id, (await createBook()).id);
    const [third, fourth] = [await createBook(), await createBook()];

    const response = await requestDuringLoan('member', { memberId: member.id, bookId: third.id }, () =>
      requestLoan(member.id, fourth.id),
    );

    expect(response.body).toMatchObject({ status: 409, code: 'LOAN_LIMIT_REACHED' });
  });
});

describe('returning and listing', () => {
  test('AC-05: a return frees the copy and works only once', async () => {
    const book = await createBook();
    const loan = await borrow((await createMember()).id, book.id);
    now = daysAfterStart(3);

    const returned = await api.post(`/api/loans/${loan.id}/return`).expect(200);
    expect(returned.body).toMatchObject({ id: loan.id, bookTitle: book.title, returnedAt: now.toISOString() });
    expect(await availableCopies(book.id)).toBe(1);

    const again = await api.post(`/api/loans/${loan.id}/return`);
    expect(again.body).toMatchObject({ status: 409, code: 'LOAN_ALREADY_RETURNED' });
    expect((await api.post('/api/loans/999/return')).body).toMatchObject({ status: 404, code: 'LOAN_NOT_FOUND' });
  });

  test('BR-08: two returns at once, only one succeeds', async () => {
    const loan = await borrow((await createMember()).id, (await createBook()).id);
    const responses = await Promise.all([1, 2].map(() => api.post(`/api/loans/${loan.id}/return`)));
    expect(responses.map((response) => response.status).sort()).toEqual([200, 409]);
  });

  test('AC-08: the overdue list leaves out returned loans, also those returned late', async () => {
    const late = await borrow((await createMember()).id, (await createBook()).id);
    const stillOut = await borrow((await createMember()).id, (await createBook()).id);
    now = daysAfterStart(20);
    await api.post(`/api/loans/${late.id}/return`).expect(200);

    const overdue = await api.get('/api/loans?overdue=true').expect(200);
    expect(overdue.body).toMatchObject({ totalItems: 1, items: [{ id: stillOut.id, overdue: true }] });
  });

  test('UC-06: loans are listed newest first and filtered by member', async () => {
    const member = await createMember();
    const first = await borrow(member.id, (await createBook()).id);
    await borrow((await createMember()).id, (await createBook()).id);
    now = daysAfterStart(1);
    const second = await borrow(member.id, (await createBook()).id);

    const response = await api.get('/api/loans').query({ memberId: member.id }).expect(200);
    expect((response.body as { items: LoanResponse[] }).items.map((loan) => loan.id)).toEqual([second.id, first.id]);
    expect((await api.get('/api/loans?size=1')).body).toMatchObject({ totalItems: 3, totalPages: 3 });
  });
});

test('the database refuses what two parallel requests both passed', async () => {
  const body = newBook();
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const responses = await Promise.all(Array.from({ length: 8 }, () => api.post('/api/books').send(body)));
  warn.mockRestore();

  expect(responses.filter((response) => response.status === 201)).toHaveLength(1);
  expect(responses.filter((response) => response.status === 409)).toHaveLength(7);
});
