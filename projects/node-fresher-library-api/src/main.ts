import { createApp } from './app.ts';
import { systemClock } from './clock.ts';
import { readConfig } from './config.ts';
import { createDataSource } from './database/data-source.ts';
import { BookService } from './service/book-service.ts';
import { LoanService } from './service/loan-service.ts';
import { MemberService } from './service/member-service.ts';

const config = readConfig(process.env);
const dataSource = await createDataSource(config.databaseUrl).initialize();

const app = createApp({
  books: new BookService(dataSource),
  members: new MemberService(dataSource),
  loans: new LoanService(dataSource, config.loanPolicy, systemClock),
});

const server = app.listen(config.port, (error) => {
  if (error) {
    throw error;
  }
  console.log(`Library API is running at http://localhost:${config.port}`);
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  // Finish the running requests before closing the database connections.
  process.once(signal, () => server.close(() => void dataSource.destroy()));
}
