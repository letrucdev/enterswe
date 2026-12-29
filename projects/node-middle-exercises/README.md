# Node.js Middle exercises

The solutions of the fourteen lessons, all set in one cafe. You need Node.js 26 and Docker.

```bash
npm ci
npm test                    # no Docker needed
npm run test:integration    # Testcontainers creates PostgreSQL, Redis and Kafka
npm run verify              # lint, type check and all tests
npm run event-loop          # measures how long the event loop is blocked (lesson 14)
```

| Lesson | Folder |
|---|---|
| 1. Authentication with OIDC | `src/examples/oidc`, `src/auth`, `src/profile` |
| 2. Module boundary | `src/examples/modules`, `src/ordering`, `src/loyalty`, `eslint.config.js` |
| 3. DDD basics | `src/examples/ddd`, `src/reservation` |
| 4. WebSocket with Socket.IO | `src/examples/websocket`, `src/pickup/pickup.gateway.ts` |
| 5. Realtime on many servers | `src/examples/scaling`, `src/pickup/order-board.ts` |
| 6. Caching with Redis | `src/examples/cache`, `src/opening-hours` |
| 7. Query performance | `sql/examples`, `sql/explain.sql` (used in the lesson), `src/review` |
| 8. Locking and isolation levels | `src/examples/isolation`, `src/roster` |
| 9. Delayed jobs with BullMQ | `src/examples/wake-up`, `src/unclaimed` |
| 10. Kafka | `src/examples/kafka`, `src/beans` |
| 11. Outbox and inbox | `src/examples/outbox`, `src/welcome` |
| 12. Resilience and rate limits | `src/examples/resilience`, `src/promo` |
| 13. Observability | `src/examples/metrics`, `src/telemetry` |
| 14. Load testing and the event loop | `src/examples/load`, `event-loop/blocking.ts` (used in the lesson), `src/report` |

The tables are in `sql/schema.sql`.
