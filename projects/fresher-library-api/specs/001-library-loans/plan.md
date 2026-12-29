## Technology

| Part | Choice | Reason |
|---|---|---|
| Language | Java 21 | Has records and text blocks, supported by Spring Boot 4.2 |
| Framework | Spring Boot 4.2.1, Spring MVC | Fits a synchronous REST API, easy to learn |
| Data access | Spring Data JPA | Less repeated code for CRUD |
| Database | PostgreSQL 17 | Has partial unique indexes, needed for BR-06 |
| Schema management | Flyway | The schema has a history and is built the same way on every machine |
| Testing | JUnit, Mockito, AssertJ, MockMvcTester | Included in the test starters |

## Design decisions

**D-01. Available copies are not stored.** The value is the total copies minus the number of open loans. One more column would create two sources of data that can disagree. The price is that every read must count loans, so there is the index `ix_loan_open_book`.

**D-02. Lock rows when a book is borrowed.** Counting and then adding a loan are two steps. Two requests running in parallel can both see one copy left. The service locks the `member` row and then the `book` row with `SELECT ... FOR UPDATE`, always in that order so that there is no deadlock.

**D-03. The database keeps the last line of defense.** The unique constraints for ISBN, email and open loans still hold when the code has a bug. A violation becomes a 409 with the code `DATA_CONFLICT`.

**D-04. Services return DTOs.** `open-in-view` is off, so lazy relations must be read inside the transaction. Mapping to a DTO in the service makes that clear.

**D-05. Time comes from `Clock`.** Tests can fix the time to check due dates.

**D-06. Limits are configuration.** The maximum number of open loans and the loan period are read from `library.loan`, because a library can change its rules.

## Open questions

- An error in a URL parameter (for example `size=51`) returns 400 in the default format of Spring, without a `code` field.
- Search uses `LIKE '%keyword%'`, so it cannot use an index. This is acceptable for a few thousand books. The Middle level teaches how to solve it.
