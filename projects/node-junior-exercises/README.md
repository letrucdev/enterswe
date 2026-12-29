# Bài tập Node.js Junior

Lời giải của mười hai bài học, cùng bối cảnh một quán cà phê. Cần Node.js 26 và Docker.

```bash
npm ci
npm test                    # không cần Docker
npm run test:integration    # Testcontainers tự tạo PostgreSQL
npm run verify              # lint, kiểm tra kiểu và mọi test
```

| Bài | Thư mục |
|---|---|
| 1. NestJS và dependency injection | `src/nest-intro`, `src/ordering` |
| 2. Request lifecycle | `src/pipeline`, `src/slow-request` |
| 3. Authentication bằng JWT | `src/login`, `src/badge` |
| 4. Authorization | `src/access`, `src/gift-card` |
| 5. API design | `src/api-basics`, `src/top-up` (ví dụ trong bài), `src/sale/sale.controller.ts` |
| 6. Concurrency | `src/race`, `src/menu` |
| 7. Query và index | `src/examples/queries`, `sql/examples/index.sql`, `sql/examples/composite-index.sql`, `sql/explain.sql` (ví dụ trong bài), `src/sale/sale-history.ts` |
| 8. Gọi external service | `src/examples/calls`, `src/delivery` |
| 9. Background job | `src/examples/jobs`, `sql/examples/once.sql`, `src/birthday/birthday-coupons.ts` |
| 10. Testing ứng dụng NestJS | `src/examples/testing`, `sql/examples/template.sql`, `test/integration/examples`, `test/support` |
| 11. Logging và health check | `src/examples/logs`, `src/birthday/birthday.health.ts` |
| 12. Docker và CI | `examples/docker`, `examples/ci`, `smoke-test.sh` |

Các bảng nằm trong `sql/schema.sql`.
