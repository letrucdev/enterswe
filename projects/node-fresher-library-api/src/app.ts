import express, { type Express } from 'express';
import type { BookService } from './service/book-service.ts';
import type { LoanService } from './service/loan-service.ts';
import type { MemberService } from './service/member-service.ts';
import { bookRoutes } from './web/book-routes.ts';
import { errorHandler, notFoundHandler } from './web/error-handler.ts';
import { loanRoutes } from './web/loan-routes.ts';
import { memberRoutes } from './web/member-routes.ts';

export interface Services {
  books: BookService;
  members: MemberService;
  loans: LoanService;
}

export function createApp({ books, members, loans }: Services): Express {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json());

  app.use('/api/books', bookRoutes(books));
  app.use('/api/members', memberRoutes(members));
  app.use('/api/loans', loanRoutes(loans));

  // Order matters: these two only see what no route answered.
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
