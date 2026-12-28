# Changing a large or busy table

An ordinary `CREATE INDEX` blocks writes until it is done. An ordinary `ADD CONSTRAINT ... CHECK` blocks reads and writes while it scans the table.

## Index

In a file of its own:

```sql
CREATE INDEX CONCURRENTLY ix_loan_due_at ON loan (due_at);
```

It needs `spring.flyway.postgresql.transactional-lock: false`. If the build fails, PostgreSQL leaves an invalid index behind: drop it before trying again.

## Check constraint

Two files, so that the short lock of the first one is released before the scan:

```sql
-- V2__add_book_author_check.sql
ALTER TABLE book ADD CONSTRAINT ck_book_author CHECK (author <> '') NOT VALID;
```

```sql
-- V3__validate_book_author_check.sql
ALTER TABLE book VALIDATE CONSTRAINT ck_book_author;
```

`NOT VALID` already applies to new rows. The second file fails if an old row breaks the rule, so look for such rows first and ask the user what to do with them.

## NOT NULL

Add `CHECK (column IS NOT NULL) NOT VALID`, validate it in a second file, then `SET NOT NULL` in a third one. PostgreSQL uses the valid constraint and skips the scan. The constraint can be dropped afterwards.
