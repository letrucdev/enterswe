# Library API

- `specs/001-library-loans/spec.md` decides behaviour. When code and spec disagree, ask before changing either.
- Work through `tasks.md` in order. One task, one commit. Run `mvn test` before each commit.
- Layers: `web` -> `service` -> `repository` -> `domain`. Controllers hold no business rule.
- Tables and columns use `snake_case`. Date-times are `TIMESTAMPTZ`, read through the injected `Clock`.
- Never edit a migration that was already applied. Add a new `V<n>__*.sql`.
- Every business rule `BR-xx` has at least one test.
- Every feature, fix or refactor follows the `research-first-workflow` skill when it is installed.
