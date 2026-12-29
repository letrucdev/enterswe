## Technology

| Part | Choice | Reason |
|---|---|---|
| Base | Java 21, Spring Boot 4.2.1, PostgreSQL 17, Flyway | Same as the Fresher project |
| Login | Spring Security, OAuth2 Resource Server | A library checks the JWT, we do not write that ourselves |
| Calling the messaging service | `RestClient`, `@Retryable` | Built into Spring Framework 7 |
| Testing | Testcontainers | The tests create their own database, nothing to install first |
| Monitoring | Actuator, logs in ECS format | Built into Spring Boot |

## Design decisions

**D-01. Packages follow features.** `auth`, `account`, `slot`, `appointment`, `reminder`. A change to one feature opens one package. The Fresher project is split by layer because it has only one main feature.

**D-02. The access token is a JWT signed with HS256 that lives 15 minutes.** The same application issues and checks the token, so one secret key is enough. When a second service needs to check it, move to asymmetric keys.

**D-03. The refresh token is a random string, stored as a SHA-256 hash.** A random 256-bit string cannot be guessed, so it does not need the slow hash that passwords need. Each session is one row in `login_session`. Exchanging a token is one conditional `UPDATE` of that row, so two exchanges at the same time cannot both succeed.

**D-04. Ending a session does not revoke access tokens already issued.** An old token still works for at most 15 minutes. The trade-off saves a database lookup of the session on every request.

**D-05. Rights by role sit on the controller, rights by data sit in the query.** Every operation on appointments reads through `AppointmentAccess.visibleTo`. No path reads an appointment and forgets to check the owner.

**D-06. The constraint decides, the service only reports early.** `uq_appointment_active_slot` keeps BR-06, `ex_time_slot_overlap` keeps BR-05. `ApiExceptionHandler` turns the constraint name into an error code, so the loser of a race still gets `SLOT_TAKEN`.

**D-07. `@Version` on appointments.** When a patient cancels just as the doctor records the result, one of the two gets 409 `DATA_CONFLICT`, and nobody overwrites the other.

**D-08. Reminders claim the work first and send after.** One `UPDATE` marks `reminded_at` and commits, then the messaging service is called. If the application dies between the two steps, one reminder is lost, and in return nobody is reminded twice. When sending fails, the mark is removed so that the next run sends again.

**D-09. There is no `/api/v2`, so there is no versioning mechanism.** Paths start with `/api/v1` to leave room.

## Open points

- Failed logins are not limited. This is needed before opening to the internet, and is often done at the gateway.
- Expired `login_session` rows are not cleaned up.
- The 401 and 403 answers of Spring Security have no body, only the `WWW-Authenticate` header.
- When the messaging service has accepted a message but the answer is lost, the application sends again with the same `Idempotency-Key`. Only a service that supports this header avoids a duplicate.
