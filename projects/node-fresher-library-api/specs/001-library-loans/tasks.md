Work in order. Every task ends with a test run and a commit.

### Phase 1: Project skeleton

- [ ] **T-01** Run `docker compose up -d` and check the connection to PostgreSQL.
- [ ] **T-02** Create the TypeScript project with Vitest and ESLint. `npm run verify` runs with one test.
- [ ] **T-03** Write the migration that creates the three tables of the ERD, and `data-source.ts`. Run the application and check that the three tables exist.

### Phase 2: Books and members

- [ ] **T-04** `ERROR_CODES`, `BusinessError`, `errorHandler`.
- [ ] **T-05** Entity `Book`, `BookRequest`, `BookService.create`, `POST /api/books`. (UC-01, BR-01, AC-07)
- [ ] **T-06** `GET /api/books/:id` and `PUT /api/books/:id`. (UC-01, BR-02)
- [ ] **T-07** Entity `Member`, create a member, view it, change its status. (UC-03, BR-10)

### Phase 3: Borrowing and returning

- [ ] **T-08** Entity `Loan` and tests: due time, overdue, returning twice. (BR-07, BR-08)
- [ ] **T-09** A test for every lending rule, written before the code and seen to fail. (BR-03 to BR-06, BR-09)
- [ ] **T-10** `LoanService.borrow` and `POST /api/loans` until T-09 passes. (UC-04, AC-01 to AC-04)
- [ ] **T-11** `LoanService.returnBook` and `POST /api/loans/:id/return`. (UC-05, AC-05)

### Phase 4: Queries

- [ ] **T-12** `GET /api/books` shows available copies, without one SQL statement for each book. (UC-02)
- [ ] **T-13** `GET /api/loans` filters by member and overdue. (UC-06, AC-08)

### Phase 5: Verification

- [ ] **T-14** Test two requests that compete for the last copy. Without the lock the test must fail. (AC-06)
- [ ] **T-15** Go through the whole acceptance table and compare with the sample source.
