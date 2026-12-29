## Technology

| Part | Choice | Why |
|---|---|---|
| Base | Node.js 26, TypeScript 6, NestJS 12, Express 5 | NestJS splits the application into modules and wires the classes itself |
| Database | PostgreSQL 17, TypeORM 1.1 through `@nestjs/typeorm` | Same as the Fresher project |
| Login | `@nestjs/authentication` | A library issues and checks JWTs, rotates refresh tokens and hashes passwords, nothing hand-written |
| Validation | Zod 4 with `StandardSchemaValidationPipe` of NestJS | One schema both validates and gives the TypeScript type |
| Date and time | `Temporal` | Built into Node.js 26, gets days and hours right in the time zone of the clinic |
| Message service calls | `@nestjs/http-client` | Has timeouts and retries |
| Scheduled jobs | `@nestjs/schedule` | Has time zones and does not run over itself |
| Monitoring | `@nestjs/terminus`, `nestjs-pino` | Health checks and JSON logs with a request id |
| Testing | Vitest, supertest, Testcontainers | The tests create the database, nothing to install first |

## Design decisions

**D-01. Each feature is a module.** `auth`, `account`, `slot`, `appointment`, `reminder`. A change to one feature opens one folder. The Fresher project is split by layer because it has only one main feature.

**D-02. The access token is a JWT signed with HS256 and lives 15 minutes.** The same application issues and checks the token, so one secret key is enough. When a second service has to check tokens, switch to an asymmetric key.

**D-03. The library creates the refresh token, the database only keeps its SHA-256.** Each login is one `login_session` row, each token exchange adds one `refresh_token` row. A used token is kept to notice a second use. Marking it as used is one conditional `UPDATE`, so two parallel exchanges cannot both succeed.

**D-04. Ending a session does not end the access tokens already issued.** An old token works for at most 15 more minutes. This trade-off saves a database read on every request to check the session.

**D-05. Closed by default.** The login guard applies to every route, a public route has to say `@Public()`. Role rules sit on controllers with `@Roles()`. Data rules sit in the `visibleAppointments` query, so no path reads an appointment and forgets to check the owner.

**D-06. The constraint decides, the service only reports the error early.** `uq_appointment_active_slot` holds BR-06, `ex_time_slot_overlap` holds BR-05. `ProblemFilter` turns the constraint name into an error code, so the loser of a race still gets `SLOT_TAKEN`.

**D-07. The version is compared in the `UPDATE` statement.** `@VersionColumn` only raises the number, `save()` does not compare the old one. So every change to an appointment goes through `UPDATE ... WHERE id = ? AND version = ?`. If a patient cancels while the doctor records the result, one of them gets 409 `DATA_CONFLICT` and neither overwrites the other.

**D-08. A reminder is claimed first and sent after.** The `UPDATE` sets `reminded_at` and commits by itself, only then is the message service called. If the application dies between the two steps, one reminder is lost, and in return nobody is reminded twice. When sending fails, the mark is removed so the next run sends it.

**D-09. There is no `/api/v2`, so there is no versioning mechanism.** Paths start with `/api/v1` to leave room.

## Differences from the Spring Boot version

- 401 and 403 responses have a Problem Details body.
- The role check runs before validation, so a person without permission always gets 403.
- A wrong HTTP method gets 404 instead of 405, because Express does not tell the two cases apart.
- Expired sessions of an account are removed at the next login or token exchange of that account.

## Open questions

- Failed logins are not limited yet. This is needed before the API is opened to the internet, and is often done at a gateway.
- Expired sessions of people who never come back stay in the database.
- When two instances start on a database that has no tables yet, one reports a migration error and tries again. For a clean log, run the migration as a separate step before deployment.
- When the message service received a reminder but its answer was lost, the application sends it again with the same `Idempotency-Key`. The service must support this header, otherwise the message arrives twice.
