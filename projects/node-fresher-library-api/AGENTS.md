# Library API (Express)

- `specs/001-library-loans/spec.md` decides behaviour. When code and spec disagree, ask before changing either.
- Work through `tasks.md` in order. One task, one commit. Run `npm test` before each commit, `npm run verify` before a pull request.
- Layers: `web` -> `service` -> `domain`. Routes parse the input and hold no business rule.
- Tables and columns use `snake_case`. Date-times are `TIMESTAMPTZ`; the current time comes from the injected `Clock`.
- Migrations are SQL written by hand. Never edit one that was already applied; add a new file and list it in `data-source.ts`.
- Give every `@Column` an explicit `type`: decorator metadata is off.
- Every business rule `BR-xx` has at least one test. A test of a lock must fail when the lock is removed.
- Every feature, fix or refactor follows the `research-first-workflow` skill when it is installed.
