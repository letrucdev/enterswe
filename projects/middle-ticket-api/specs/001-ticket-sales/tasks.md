Work in order. Each task ends with a test run and a commit.

### Phase 1: Project skeleton

- [ ] **T-01** Create the project, `compose.yaml` and `V1__create_ticket_tables.sql` from the ERD.
- [ ] **T-02** Test setup: PostgreSQL, Kafka, Redis and a fake issuer.
- [ ] **T-03** `ModuleStructureTest`, `ErrorCode`, `ApiExceptionHandler`.
- [ ] **T-04** `SecurityConfig`: issuer, audience, roles. (AC-12)

### Phase 2: Events

- [ ] **T-05** Create, edit and publish events. (UC-01, BR-01 to BR-03)
- [ ] **T-06** Search and keyset pagination. (UC-02, AC-13)
- [ ] **T-07** Cache event details and ticket inventory. (D-07, AC-08, AC-09)

### Phase 3: Ordering

- [ ] **T-08** `Inventory`: take and return tickets. (BR-05)
- [ ] **T-09** Order tickets, with a test of 200 people ordering at once. (UC-03, AC-01, AC-02, AC-03)
- [ ] **T-10** Cancel and expire. (UC-05, UC-06, AC-04)

### Phase 4: Messages

- [ ] **T-11** `Outbox`, `OutboxRelay`. (D-05, AC-10)
- [ ] **T-12** `Inbox`, dead letter topic. (D-06)

### Phase 5: Payment and tickets

- [ ] **T-13** `PaymentGateway`: timeout, circuit breaker. (AC-11)
- [ ] **T-14** Receive notifications: signature, repeats, wrong amount. (BR-10, BR-14, AC-05, AC-06)
- [ ] **T-15** Issue tickets. (BR-12, AC-05)
- [ ] **T-16** Refund when money arrives late. (UC-07, AC-07)

### Phase 6: Measure

- [ ] **T-17** A trace goes from the request through the outbox to the consumers.
- [ ] **T-18** Outbox metrics and an alert.
- [ ] **T-19** Load test scenario, measure and compare with the non-functional requirements.
- [ ] **T-20** Go through the acceptance table and compare with the sample source.
