# Auction API (NestJS)

- `specs/001-auctions/spec.md` decides behaviour. When code and spec disagree, ask before changing either.
- Work through `tasks.md` in order. One task, one commit. Run `npm test` before each commit, `npm run verify` before a pull request.
- Modules: `auction`, `payment`, `deposit`, `bidding`, `settlement`, `live`, `notice`. Dependencies go one way and only through `index.ts`. ESLint checks it, the table is in `eslint.config.js`.
- Change an auction, a bid, a deposit or an offer only inside `LockedAuctions.change`. It locks the auction first. Never lock anything before it.
- Never call Redis, Kafka or the payment gateway inside a transaction. Messages go through `change.tell`, wake-ups through `change.wakeUpAt`.
- The time comes from the injected `Clock`, asked after the lock. Never decide by `Date.now()`.
- BullMQ only wakes. A handler checks the database again and may run twice, also at the same time.
- Money moves in the transaction of the notification, never in a Kafka consumer.
- Every consumer may get a message twice. Use the inbox when that would be visible.
- The application must keep working without Redis, and accept bids without Kafka.
- Tokens are checked by `@nestjs/authentication`, for HTTP and for Socket.IO. Do not write your own check.
- Never log a token, a signature, an email or a payment link. Never show the id of a person to another one: use `bidderNo`.
- Tables and columns use `snake_case`. Date-times are `TIMESTAMPTZ`. Never edit a migration that was already applied.
- Every business rule `BR-xx` has at least one test. A test of a lock or a constraint must fail when that is removed.
- Every feature, fix or refactor follows the `research-first-workflow` skill when it is installed.
