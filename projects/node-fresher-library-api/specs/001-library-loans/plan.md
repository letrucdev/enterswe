## Technology

| Part | Choice | Reason |
|---|---|---|
| Language | TypeScript 6.0 on Node.js 26 LTS | Catches type errors before running |
| Framework | Express 5 | Small, shows where a request goes, forwards errors of async functions by itself |
| Data access | TypeORM 1.1 | Has row locks and transactions, can be used again with NestJS |
| Database | PostgreSQL 17 | Has partial unique indexes, needed for BR-06 |
| Schema management | TypeORM migrations, SQL written by hand | The schema has a history and is built the same way on every machine |
| Input validation | Zod 4 | One declaration for both the type and the rules |
| Testing | Vitest, Supertest | Runs TypeScript, calls the API without opening a fixed port |

## Design decisions

**D-01. Available copies are not stored.** The value is the total copies minus the number of open loans. One more column would create two sources of data that can disagree. The price is that every read must count loans, so there is the index `ix_loan_open_book`.

**D-02. Lock rows when a book is borrowed.** Node.js runs JavaScript on one thread, but two requests still interleave at every `await`. The service locks the `member` row and then the `book` row with `SELECT ... FOR UPDATE`, always in that order so that there is no deadlock.

**D-03. The database keeps the last line of defence.** The unique constraints for ISBN, email and open loans still hold when the code has a bug. A violation becomes a 409 with the code `DATA_CONFLICT`.

**D-04. Services return DTOs.** Entities do not leave the service, so renaming a column does not change the API.

**D-05. Time comes from `Clock`.** Tests can fix the time to check due dates.

**D-06. Limits are configuration.** The maximum number of open loans and the loan period come from environment variables. With a wrong value the application does not start.

**D-07. Migrations are written by hand.** The generator of TypeORM misses changes inside a `CHECK` or an index condition when the name stays the same.

**D-08. `BIGINT` is read as a number.** By default the driver returns a string. The ids in this system are far below 2^53, and the API contract declares integers.

## Open questions

- A wrong method (for example `DELETE /api/books/1`) returns 404, the default of Express, not 405.
- Search has to scan the whole `book` table because the keyword can be in the middle of a title. This is acceptable for a few thousand books. The Middle level teaches how to solve it.
- The application runs migrations when it starts. This is fine with one running copy. Several copies starting at once can collide.
