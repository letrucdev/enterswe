## Technology

| Part | Choice | Reason |
|---|---|---|
| Platform | Node.js 26, TypeScript 6, NestJS 12, Express 5 | Same as the Junior project |
| Database | PostgreSQL 17, TypeORM 1.1 | Same as the Junior project |
| Login | Keycloak, `@nestjs/authentication` with JWKS | No passwords are stored. The library checks signature, issuer and audience for both HTTP and Socket.IO |
| Realtime | Socket.IO, Redis adapter | Rooms and reconnection are built in, messages reach other servers |
| Timers | BullMQ on Redis | Wakes up on time, works across servers |
| Messages | Kafka through `kafkajs` | Keeps the order per auction, can be read again. `kafkajs` has had no release since 2023, changing libraries only touches the `messaging` module |
| Outbox | `@nestjs/outbox` | Writes the event in the same transaction, with relay, inbox and dead letters |
| Calling the payment gateway | `@nestjs/http-client`, `@nestjs/resilience` | Timeout and circuit breaker |
| Rate limiting | `@nestjs/throttler`, with our own storage | The existing Redis storage does not support NestJS 12 yet |
| Observability | OpenTelemetry, Pino | Traces, metrics and logs share the trace id |
| Testing | Vitest, Testcontainers, k6 | Real PostgreSQL, Redis and Kafka in Docker |

## Design decisions

**D-01. One application split into modules.** Dependencies go one way, ESLint reports an error when they go back. Other modules may only use what `index.ts` offers.

| Module | May use |
|---|---|
| `auction`: auctions, search, drafting and publishing | |
| `payment`: calls the payment gateway, receives notifications, refunds | `auction` |
| `deposit`: deposits | `auction`, `payment` |
| `bidding`: bidding | `auction`, `deposit` |
| `settlement`: closing auctions, rights to buy, cancelling | `auction`, `payment`, `deposit`, `bidding` |
| `live`: Socket.IO | `auction` |
| `notice`: notices | `auction`, `live` |

**D-02. Every change to an auction goes through `LockedAuctions.change`.** This function opens a transaction, locks the auction row, runs the work, then saves the auction and the event. So bidding, closing, incoming money and cancelling always take turns. The auction lock is always taken first, so there is no deadlock.

**D-03. The current price sits on the auction row.** This repeats data from the `bid` table, against 3NF. In return, no bid and no read has to search for the highest price. The auction row is always locked while bidding, so the two places cannot drift apart.

**D-04. The time comes from PostgreSQL, after the lock is held.** Several servers have clocks that differ, there is only one database. If the time were asked before the lock, a bid that had to wait would carry an old time and slip past the end.

**D-05. PostgreSQL decides, BullMQ only wakes.** Bidding does not touch the job. A job that runs after the auction was extended moves itself to the new time. Every 30 seconds a sweep looks for work that is overdue, in case Redis lost data.

**D-06. Money is handled in one transaction, not through Kafka.** A payment notification changes the deposit or the right to buy at once. If it went through Kafka, five minutes of Kafka being down would make a person who had paid lose the deposit. The `payment` module does not know `deposit` and `settlement`: these two modules register their own handling.

**D-07. Kafka carries what may arrive later.** The topic `auction-state` is for realtime, `auction-events` for notices. The key is the auction id, so each auction keeps its order.

**D-08. Notices use an inbox, realtime messages do not.** Notices are stored, so a duplicate has to be dropped. Realtime messages have a `version`, and the client drops old ones itself.

**D-09. The payment gateway is called outside the transaction.** A slow payment gateway must not hold the lock of an auction.

**D-10. A refund claims the work first and calls later.** One `UPDATE` raises the attempt count and sets the time of the next attempt, and only then is the call made. If the server dies in between, the next run sends the same `Idempotency-Key` again and the payment gateway does not refund twice. Each payment has at most one refund, enforced by a unique constraint.

**D-11. Auction details are cached for 5 seconds and removed right after the auction changes.** A request that read the old version can write the cache again just after it was removed, so both are needed. Bidding never reads the cache.

**D-12. Without Redis it is slower, it does not stop.** The cache is skipped, rate limiting counts in the memory of each server, timer commands do not make a request wait, and the sweep still closes auctions.

**D-13. The fake payment gateway has to be switched on explicitly.** Anybody can confirm a payment at the fake gateway. With neither the address of a real gateway nor `AUCTION_FAKE_PAYMENTS=true`, the application does not start, and `NODE_ENV=production` does not allow the fake gateway.

## Open questions

- An auction whose time is up but that is not closed yet is in none of the groups of the search page. Normally under 1 second, at most about 30 seconds while Redis is down.
- `kafkajs` prints a `TimeoutNegativeWarning` when it starts on Node.js 26. This warning does not affect messages.
- The auction row is a hot spot: all bids of one auction have to take turns.
- There is no daily reconciliation with the payment gateway yet.
- There is no API to manage the dead letters of the outbox yet, they have to be read in the database.
- A server that has just started and cannot fetch the public key of Keycloak answers 500 to requests with a token, the library pauses and then asks again. Once it has the key, a stopped Keycloak has no effect.
- A person whose account is locked in Keycloak can still use an old access token until it expires.
