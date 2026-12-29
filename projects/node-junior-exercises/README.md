# Node.js Junior exercises

Solutions of the twelve lessons, all set in a cafe. Needs Node.js 26 and Docker.

```bash
npm ci
npm test                    # no Docker needed
npm run test:integration    # Testcontainers creates PostgreSQL itself
npm run verify              # lint, type check and every test
```

| Lesson | Folder |
|---|---|
| 1. NestJS and dependency injection | `src/nest-intro`, `src/ordering` |
| 2. Request lifecycle | `src/pipeline`, `src/slow-request` |
| 3. Authentication with JWT | `src/login`, `src/badge` |
| 4. Authorization | `src/access`, `src/gift-card` |
| 5. API design | `src/api-basics`, `src/top-up` (examples in the lesson), `src/sale/sale.controller.ts` |
| 6. Concurrency | `src/race`, `src/menu` |
| 7. Queries and indexes | `src/examples/queries`, `sql/examples/index.sql`, `sql/examples/composite-index.sql`, `sql/explain.sql` (examples in the lesson), `src/sale/sale-history.ts` |
| 8. Calling external services | `src/examples/calls`, `src/delivery` |
| 9. Background jobs | `src/examples/jobs`, `sql/examples/once.sql`, `src/birthday/birthday-coupons.ts` |
| 10. Testing a NestJS application | `src/examples/testing`, `sql/examples/template.sql`, `test/integration/examples`, `test/support` |
| 11. Logging and health checks | `src/examples/logs`, `src/birthday/birthday.health.ts` |
| 12. Docker and CI | `examples/docker`, `examples/ci`, `smoke-test.sh` |

The tables are in `sql/schema.sql`.
