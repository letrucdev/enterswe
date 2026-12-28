---
name: add-migration
description: Writes a Flyway migration for the library database, which is already in production. Use before writing or changing anything in db/migration - a new or changed table, column, index or constraint, or a slow query that may need an index - even if the user only asks for "a new field" and does not say migration.
compatibility: Needs git and a JDK (21 or later) for scripts/CheckMigrations.java.
---

# Add a migration

## Tables in production

| Table | Rows | Writes |
|---|---|---|
| `loan` | 30 million | all day, from every branch |
| `book` | 5 million | nightly import and by hand |
| `member` | 40 thousand | rare |

The application runs its migrations at startup, while the old version still serves requests. `loan` and `book` count as large.

## Steps

1. Run `java scripts/CheckMigrations.java --base main` (path relative to this skill, run it from the project root). It prints the next free version. Fix the problems it reports first.
2. Write `V<next>__<what_it_does>.sql`. Names start with `uq_`, `ck_`, `fk_` or `ix_`, then the table.
3. For an index, a constraint or `NOT NULL` on a large table, read [references/large-tables.md](references/large-tables.md) before writing SQL. Any other change is one plain statement.
4. Run the script again. It must exit with 0.
5. Run the integration tests against PostgreSQL and show the Flyway lines of the log. If you cannot, say so.

## Gotchas

- An applied migration never changes, not even a comment: Flyway stores its checksum.
- `CREATE INDEX CONCURRENTLY` hangs at startup, without an error, unless `spring.flyway.postgresql.transactional-lock` is `false` in `application.yml`.
