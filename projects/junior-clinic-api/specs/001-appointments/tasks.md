Work in order. Each task ends with a test run and a commit.

### Phase 1: Project skeleton

- [ ] **T-01** Create the project and write `V1__create_clinic_tables.sql` from the ERD.
- [ ] **T-02** `TestcontainersConfiguration` and one test that starts the application.
- [ ] **T-03** `ErrorCode`, `BusinessException`, `ApiExceptionHandler`.

### Phase 2: Login

- [ ] **T-04** `Account`, patient registration. (UC-01, BR-01, BR-02)
- [ ] **T-05** `SecurityConfig`, `AccessTokens`, login. (UC-01, AC-01)
- [ ] **T-06** `LoginSessions`: token exchange, reuse detection, logout. (BR-13, AC-07)
- [ ] **T-07** The first receptionist and creating staff accounts. (UC-02, BR-03)

### Phase 3: Time slots

- [ ] **T-08** `SlotPolicyTest`, then `SlotPolicy`. (BR-04, AC-10)
- [ ] **T-09** Open, delete and list free time slots. (UC-03, BR-05, BR-14, AC-02, AC-06)

### Phase 4: Appointments

- [ ] **T-10** `AppointmentTest`, then `Appointment`. (BR-08 to BR-10)
- [ ] **T-11** Booking, with a test of two people booking at the same time. (UC-04, AC-03)
- [ ] **T-12** `AppointmentAccess`, list and detail. (UC-08, BR-11, AC-04)
- [ ] **T-13** Cancel, move, record the result. (UC-05 to UC-07, AC-05)

### Phase 5: Reminders

- [ ] **T-14** `ReminderGateway` with a stub server: timeout, retry, no retry on 4xx. (UC-09)
- [ ] **T-15** `ReminderJob` and `ReminderClaims`. (BR-12, AC-08, AC-09, AC-11)

### Phase 6: Ship it

- [ ] **T-16** Actuator, structured logs, request id.
- [ ] **T-17** `Dockerfile` and CI pipeline.
- [ ] **T-18** Go through the whole acceptance table and compare with the sample source.
