# Bài tập Node.js Middle

Lời giải của mười bốn bài học, cùng bối cảnh một quán cà phê. Cần Node.js 26 và Docker.

```bash
npm ci
npm test                    # không cần Docker
npm run test:integration    # Testcontainers tự tạo PostgreSQL, Redis và Kafka
npm run verify              # lint, kiểm tra kiểu và mọi test
npm run event-loop          # đo event loop bị chặn bao lâu (bài 14)
```

| Bài | Thư mục |
|---|---|
| 1. Authentication bằng OIDC | `src/examples/oidc`, `src/auth`, `src/profile` |
| 2. Module boundary | `src/examples/modules`, `src/ordering`, `src/loyalty`, `eslint.config.js` |
| 3. DDD cơ bản | `src/examples/ddd`, `src/reservation` |
| 4. WebSocket với Socket.IO | `src/examples/websocket`, `src/pickup/pickup.gateway.ts` |
| 5. Realtime trên nhiều server | `src/examples/scaling`, `src/pickup/order-board.ts` |
| 6. Cache với Redis | `src/examples/cache`, `src/opening-hours` |
| 7. Query performance | `sql/examples`, `sql/explain.sql` (ví dụ trong bài), `src/review` |
| 8. Locking và isolation level | `src/examples/isolation`, `src/roster` |
| 9. Delayed job với BullMQ | `src/examples/wake-up`, `src/unclaimed` |
| 10. Kafka | `src/examples/kafka`, `src/beans` |
| 11. Outbox và inbox | `src/examples/outbox`, `src/welcome` |
| 12. Resilience và rate limit | `src/examples/resilience`, `src/promo` |
| 13. Observability | `src/examples/metrics`, `src/telemetry` |
| 14. Load testing và event loop | `src/examples/load`, `event-loop/blocking.ts` (ví dụ trong bài), `src/report` |

Các bảng nằm trong `sql/schema.sql`.
