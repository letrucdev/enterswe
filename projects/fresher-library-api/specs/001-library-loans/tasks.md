Work in order. Every task ends with a test run and a commit.

### Phase 1: Project skeleton

- [ ] **T-01** Run `docker compose up -d` and check the connection to PostgreSQL.
- [ ] **T-02** Write the migration `V1__create_library_tables.sql` from the ERD. Run the application and check that the three tables exist.

### Phase 2: Books and members

- [ ] **T-03** `ErrorCode`, `BusinessException`, `ApiExceptionHandler`.
- [ ] **T-04** Entity `Book`, `BookRepository`, `BookService.create`, `POST /api/books`. (UC-01, BR-01, AC-07)
- [ ] **T-05** `GET /api/books/{id}` and `PUT /api/books/{id}`. (UC-01, BR-02)
- [ ] **T-06** Entity `Member`, create a member, view it, change its status. (UC-03, BR-10)

### Phase 3: Borrowing and returning

- [ ] **T-07** Entity `Loan` and `LoanTest`: due time, overdue, returning twice. (BR-07, BR-08)
- [ ] **T-08** `LoanServiceTest` for every rule, written before the code and seen to fail. (BR-03 to BR-06, BR-09)
- [ ] **T-09** `LoanService.borrow` and `POST /api/loans` until T-08 passes. (UC-04, AC-01 to AC-04)
- [ ] **T-10** `LoanService.returnBook` and `POST /api/loans/{id}/return`. (UC-05, AC-05)

### Phase 4: Queries

- [ ] **T-11** `GET /api/books` shows available copies, using one query. (UC-02)
- [ ] **T-12** `GET /api/loans` filters by member and overdue. (UC-06, AC-08)

### Phase 5: Verification

- [ ] **T-13** `LibraryFlowIT` with a real PostgreSQL, including two requests in parallel. (AC-06)
- [ ] **T-14** Go through the whole acceptance table and compare with the sample source.
