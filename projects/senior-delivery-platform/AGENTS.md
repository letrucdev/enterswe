# Delivery platform

- `specs/001-split-monolith/spec.md` decides behaviour. When code and spec disagree, ask before changing either.
- Large decisions are in `docs/adr`. Never edit an accepted one. Write a new one that replaces it.
- Work through `tasks.md` in order. One task, one commit. Run `mvn verify` before each commit.
- A service never reads the database of another one and never shares a business class. `platform-spring-boot-starter` holds technical code only.
- A message is written with `Outbox.add`, never sent with `KafkaTemplate` from a business transaction. Every consumer expects repeats and late messages.
- A consumer declares only the fields it reads, and writes them down in a contract test. Commit the changed file in `pacts`.
- Fields of a message are only added. Renaming or removing one needs a new message type.
- The only synchronous call between services is the location of a courier. A new one needs an ADR with its deadline and its answer when the other side is away.
- A migration works with the version of the application before it. Files in `db/migration` only add. Each file is one short transaction and locks one table.
- Only `order-service` moves money, and only `Wallets` writes to the tables of the wallet.
- Tables and columns use `snake_case`. Date-times are `TIMESTAMPTZ`, read through the injected `Clock`.
- Never log a token, an address or a tracking code.
- Every business rule `BR-xx` has at least one test. A test about parallel requests must fail when the lock is removed.
