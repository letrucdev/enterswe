Work in order. Each task ends with a test run and a commit.

### Phase 1: Project skeleton

- [ ] **T-01** Create the project, `Env`, `DatabaseModule` and the `create-clinic-tables` migration from the ERD.
- [ ] **T-02** Testcontainers and one test that starts the application.
- [ ] **T-03** `ErrorCode`, `BusinessError`, `ProblemFilter`, `validationPipe`.

### Phase 2: Login

- [ ] **T-04** `Account`, patient registration. (UC-01, BR-01, BR-02)
- [ ] **T-05** `AuthModule`, `JwtAuth`, `RolesGuard`, login. (UC-01, AC-01)
- [ ] **T-06** `PostgresRefreshTokenStore` passes the contract tests of the library: token exchange, reuse detection, logout. (BR-13, AC-07)
- [ ] **T-07** The first receptionist and staff account creation. (UC-02, BR-03)

### Phase 3: Time slots

- [ ] **T-08** Tests of `SlotPolicy`, then `SlotPolicy`. (BR-04, AC-10)
- [ ] **T-09** Open, delete and list free time slots. (UC-03, BR-05, BR-14, AC-02, AC-06)

### Phase 4: Appointments

- [ ] **T-10** Tests of `Appointment`, then `Appointment`. (BR-08 to BR-10)
- [ ] **T-11** Booking, with the test of two people booking at the same time. (UC-04, AC-03)
- [ ] **T-12** `visibleAppointments`, list and detail views. (UC-08, BR-11, AC-04)
- [ ] **T-13** Cancel, move, record the result. (UC-05 to UC-07, AC-05)

### Phase 5: Reminders

- [ ] **T-14** `HttpReminderGateway` against a fake server: timeout, retry, no retry on 4xx. (UC-09)
- [ ] **T-15** `ReminderClaims` and `ReminderJob`. (BR-12, AC-08, AC-09, AC-11)

### Phase 6: Release

- [ ] **T-16** Health checks, structured logs, request id.
- [ ] **T-17** `Dockerfile` and CI pipeline.
- [ ] **T-18** Go through the acceptance table and compare with the sample source.
