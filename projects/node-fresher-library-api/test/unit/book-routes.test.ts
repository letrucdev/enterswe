import request from 'supertest';
import { beforeEach, expect, test, vi } from 'vitest';
import { createApp, type Services } from '../../src/app.ts';
import { BusinessError } from '../../src/error/business-error.ts';

// The routes run for real; only the services behind them are replaced, so no database is needed.
const books = { create: vi.fn(), update: vi.fn(), get: vi.fn(), search: vi.fn() };
const app = createApp({ books, members: {}, loans: {} } as unknown as Services);

const validBook = { isbn: '9780134685991', title: 'Effective Java', author: 'Joshua Bloch', totalCopies: 2 };

beforeEach(() => {
  vi.resetAllMocks();
});

test('create returns 201 with the address of the new book', async () => {
  books.create.mockResolvedValue({ id: 7, ...validBook, availableCopies: 2 });

  const response = await request(app).post('/api/books').send(validBook);

  expect(response.status).toBe(201);
  expect(response.headers.location).toBe('/api/books/7');
  expect(response.body).toEqual({ id: 7, ...validBook, availableCopies: 2 });
});

test('AC-07: create returns every invalid field and does not call the service', async () => {
  const response = await request(app).post('/api/books').send({ ...validBook, isbn: '123', title: ' ' });

  expect(response.status).toBe(400);
  expect(response.type).toBe('application/problem+json');
  expect(response.body).toEqual({
    status: 400,
    title: 'Bad Request',
    detail: 'The request is not valid',
    instance: '/api/books',
    code: 'VALIDATION_FAILED',
    errors: { isbn: 'ISBN must have exactly 13 digits', title: 'Title is required' },
  });
  expect(books.create).not.toHaveBeenCalled();
});

test.each([
  { totalCopies: 0, accepted: false },
  { totalCopies: 1, accepted: true },
  { totalCopies: 1000, accepted: true },
  { totalCopies: 1001, accepted: false },
  { totalCopies: 1.5, accepted: false },
])('BR-02: $totalCopies copies, accepted: $accepted', async ({ totalCopies, accepted }) => {
  books.create.mockResolvedValue({ id: 1 });
  const response = await request(app).post('/api/books').send({ ...validBook, totalCopies });
  expect(response.status).toBe(accepted ? 201 : 400);
});

test('a business error becomes its status and code', async () => {
  books.get.mockRejectedValue(new BusinessError('BOOK_NOT_FOUND'));

  const response = await request(app).get('/api/books/99');

  expect(response.status).toBe(404);
  expect(response.body).toMatchObject({ code: 'BOOK_NOT_FOUND', instance: '/api/books/99' });
});

test('search uses the default page and rejects sizes above 50', async () => {
  books.search.mockResolvedValue({ items: [] });

  await request(app).get('/api/books').expect(200);
  expect(books.search).toHaveBeenCalledWith({ keyword: '', page: 0, size: 20 });

  await request(app).get('/api/books?size=50').expect(200);
  await request(app).get('/api/books?size=51').expect(400);
  await request(app).get('/api/books?size=0').expect(400);
  await request(app).get('/api/books?page=-1').expect(400);
});

test('requests that never reach a service still get a problem response', async () => {
  const noBody = await request(app).post('/api/books');
  expect(noBody.status).toBe(400);
  expect(noBody.body).toMatchObject({ code: 'VALIDATION_FAILED' });

  const brokenJson = await request(app).post('/api/books').type('json').send('{"isbn":');
  expect(brokenJson.status).toBe(400);
  expect(brokenJson.type).toBe('application/problem+json');

  const badId = await request(app).get('/api/books/abc');
  expect(badId.body).toMatchObject({ status: 400, errors: { id: 'Must be a whole number, 0 or more' } });

  const unknownPath = await request(app).get('/api/nothing');
  expect(unknownPath.status).toBe(404);
  expect(unknownPath.type).toBe('application/problem+json');
});

test('an unexpected error is logged, and its message stays on the server', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  books.get.mockRejectedValue(new Error('password=secret'));

  const response = await request(app).get('/api/books/1');

  expect(response.status).toBe(500);
  expect(response.text).not.toContain('secret');
  expect(log).toHaveBeenCalledOnce();
});
