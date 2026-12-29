Work in order. Each task ends with one test run and one commit.

### Phase 1: Project skeleton

- [x] **T-01** Create the project, `compose.yaml` with PostgreSQL, Redis, Kafka, Keycloak, the first migration.
- [x] **T-02** Test setup: three containers and a fake issuer.
- [x] **T-03** Module boundaries in ESLint. (D-01)
- [x] **T-04** Login with JWKS, the `ADMIN` role. (AC-30)

### Phase 2: Auctions

- [x] **T-05** Create, edit, publish an auction. (UC-01, BR-01 to BR-04)
- [x] **T-06** Search and keyset pagination. (UC-02, AC-31)
- [x] **T-07** `LockedAuctions`, outbox. (D-02, D-04)

### Phase 3: Deposits

- [x] **T-08** `PaymentGateway`: timeout, circuit breaker. (AC-28)
- [x] **T-09** Receiving notifications: signature, duplicates, wrong amount. (BR-25, BR-26, AC-21)
- [x] **T-10** Paying a deposit. (UC-03, BR-06, BR-07)
- [x] **T-11** Refunds, retries, running again. (UC-10, BR-28, BR-29, AC-20)

### Phase 4: Bidding

- [x] **T-12** Bidding, with the test of 50 people bidding at once. (UC-05, AC-01 to AC-05)
- [x] **T-13** Last-minute extension. (BR-15, AC-08, AC-09)
- [x] **T-14** Rate limiting. (BR-16, AC-06)

### Phase 5: End of an auction

- [x] **T-15** Closing an auction. (UC-06, AC-10, AC-11, AC-13)
- [x] **T-16** Paying for the purchase, the deadline, the runner-up. (UC-07, UC-08, AC-14 to AC-18)
- [x] **T-17** Cancelling an auction. (UC-09, AC-19)
- [x] **T-18** Timers with BullMQ and the sweep. (D-05, AC-12)

### Phase 6: Realtime

- [x] **T-19** Kafka consumer, inbox, notices. (BR-32, AC-27)
- [x] **T-20** Socket.IO gateway, login at connection. (UC-04, AC-23, AC-24, AC-25)
- [x] **T-21** Redis adapter, test with two servers. (AC-22, AC-26)

### Phase 7: Running and measuring

- [x] **T-22** Cache of auction details. (D-11)
- [x] **T-23** A trace that follows a request through the outbox and Kafka, metrics of closing and of the outbox.
- [x] **T-24** k6 scripts, measure and compare with the non-functional requirements.
- [x] **T-25** Go through the acceptance table and compare with the sample source.
