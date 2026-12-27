# Clinic API

- `specs/001-appointments/spec.md` decides behaviour. When code and spec disagree, ask before changing either.
- Work through `tasks.md` in order. One task, one commit. Run `mvn test` before each commit.
- Packages follow features: `auth`, `account`, `slot`, `appointment`, `reminder`. Controllers hold no business rule.
- Role checks sit on controllers with `@PreAuthorize`. Ownership goes through `AppointmentAccess.visibleTo`, never around it.
- Tables and columns use `snake_case`. Date-times are `TIMESTAMPTZ`, read through the injected `Clock`, whose zone is the clinic's.
- Never log an email, a name, a reason, a result, a password or a token.
- Never edit a migration that was already applied. Add a new `V<n>__*.sql`.
- Every business rule `BR-xx` has at least one test.
