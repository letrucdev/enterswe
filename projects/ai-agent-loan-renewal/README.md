# Loan renewal

The final practice of the AI Agent track. This is the specification of a new feature for the `fresher-library-api` project, not an application of its own.

| Folder | Content |
|---|---|
| `specs/002-loan-renewal` | The specification and the task list, copy them into `specs/` of the project |
| `claude` | A sample configuration for Claude Code, read it and then copy it into `.claude/` of the project |
| `solution/renewal.patch` | A solution that passed the tests. Open it only after you have done the work yourself |

Apply the solution to a clean copy of `fresher-library-api`:

```bash
git apply --ignore-whitespace path-to/solution/renewal.patch
mvn verify
```

`mvn verify` needs PostgreSQL: run `docker compose up -d` first.
