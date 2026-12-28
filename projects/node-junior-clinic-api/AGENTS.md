# Clinic API (NestJS)

- `specs/001-appointments/spec.md` decides behaviour. When code and spec disagree, ask before changing either.
- Work through `tasks.md` in order. One task, one commit. Run `npm test` before each commit, `npm run verify` before a pull request.
- Folders follow features: `auth`, `account`, `slot`, `appointment`, `reminder`. Controllers hold no business rule.
- Every route needs a token unless it is `@Public()`. Role checks sit on controllers with `@Roles()`. Ownership goes through `visibleAppointments`, never around it.
- Tokens and password hashes come from `@nestjs/authentication`. Do not write your own.
- Change an appointment only through `saveUnlessChanged`: `save()` of TypeORM does not compare the version.
- Tables and columns use `snake_case`. Date-times are `TIMESTAMPTZ`. The current time comes from the injected `Clock`, days and hours from `ClinicCalendar`.
- Never log an email, a name, a reason, a result, a password or a token.
- Never edit a migration that was already applied. Add a new file and list it in `database.module.ts`.
- Give every `@Column` an explicit `type`. Import a class that Nest injects as a value, never with `import type`.
- Every business rule `BR-xx` has at least one test. A test of a lock or a constraint must fail when that is removed.
- Every feature, fix or refactor follows the `research-first-workflow` skill when it is installed.
