# Ticket API

- `specs/001-ticket-sales/spec.md` decides behaviour. When code and spec disagree, ask before changing either.
- Work through `tasks.md` in order. One task, one commit. Run `mvn verify` before each commit.
- Each package below `com.example.tickets` is a module. `package-info.java` lists what it may use, and `ModuleStructureTest` checks it. Do not widen a list to make the test pass: ask first.
- Modules never share message classes. Each consumer declares the fields it reads.
- Stock changes only through `Inventory`, inside the transaction of the order.
- A message is written with `Outbox.add`, never sent with `KafkaTemplate` from a business transaction. Every consumer expects repeats.
- Never call the payment gateway inside a transaction.
- Tables and columns use `snake_case`. Date-times are `TIMESTAMPTZ`, read through the injected `Clock`.
- Never log a token, a signature, a payment link or a ticket code.
- Never edit a migration that was already applied. Add a new `V<n>__*.sql`.
- Every business rule `BR-xx` has at least one test. A test about parallel requests must fail when the lock is removed.
