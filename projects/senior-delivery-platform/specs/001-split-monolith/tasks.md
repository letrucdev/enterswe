Work in this order. After each task, the system still runs and all tests pass.

### Phase 1: Understand what is there

- [ ] **T-01** Run `monolith`, go through all use cases, draw its context map.
- [ ] **T-02** Write `docs/adr/0001`. Ask someone else to read and challenge it.
- [ ] **T-03** Write tests that describe the current behaviour of the API. These tests must pass in every later step.

### Phase 2: Prepare

- [ ] **T-04** A gateway stands in front of the old application. (Step 0)
- [ ] **T-05** Starter: outbox, inbox, error format, roles. (D-08)
- [ ] **T-06** `order-service` replaces the old application, expand migrations. (Step 1, D-09)

### Phase 3: Split out tracking

- [ ] **T-07** `DeliveryChanged` for every state change. (D-05)
- [ ] **T-08** `tracking-service`: receive messages, tracking page. (UC-04, BR-12, AC-05)
- [ ] **T-09** Load the first data, compare the two sides, redirect. (Step 2)

### Phase 4: Split out dispatching

- [ ] **T-10** `dispatch-service`: couriers, jobs, assignment. (UC-03, AC-03)
- [ ] **T-11** The saga in `order-service`: assign, cancel, timeout. (UC-02, UC-05, AC-02, AC-04)
- [ ] **T-12** Contract tests for every message. (AC-10)
- [ ] **T-13** Handover. (UC-06, Step 3)
- [ ] **T-14** Courier location over gRPC: deadline, limit, circuit breaker, its own token. (BR-13, AC-07, AC-11)
- [ ] **T-15** Switch off the old part, and only in the next deployment run the contract migrations. (Steps 4 and 5)

### Phase 5: Operate

- [ ] **T-16** Test the whole migration under load. (AC-08, AC-09)
- [ ] **T-17** Inject faults: stop and slow down `dispatch-service`. (AC-06, AC-07)
- [ ] **T-18** Kubernetes manifests and tests that check them. (AC-12)
- [ ] **T-19** SLOs, alerts on the error budget burn rate, runbooks.
- [ ] **T-20** Load test, compare with the SLOs, go through the whole acceptance table.
