Work in order. Every task ends with a test run and a commit.

- [ ] **T-15** A migration that adds the number of renewals to the `loan` table, and the matching field in `Loan`. (BR-14, AC-13)
- [ ] **T-16** `LoanTest`: the new due time and the number of renewals. (BR-15)
- [ ] **T-17** `LoanServiceTest` for every rule, written before the code and seen to fail. (BR-11 to BR-14)
- [ ] **T-18** `LoanService.renew` until T-17 passes. (UC-07)
- [ ] **T-19** `POST /api/loans/{id}/renew`, add `renewalCount` to the response, update `openapi.yaml`. (UC-07)
- [ ] **T-20** `LibraryFlowIT`: renewal with a real PostgreSQL, including two requests in parallel. (AC-09, AC-10, AC-12)
- [ ] **T-21** Fill in the acceptance table for AC-09 to AC-13.
