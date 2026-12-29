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
| 1. NestJS và dependency injection | `src/ordering` |
| 2. Request lifecycle | `src/slow-request` |
| 3. Authentication bằng JWT | `src/badge` |
| 4. Authorization | `src/gift-card` |
| 5. API design | `src/top-up` (ví dụ trong bài), `src/sale/sale.controller.ts` |
| 6. Concurrency | `src/menu` |
| 7. Query và index | `sql/explain.sql` (ví dụ trong bài), `src/sale/sale-history.ts` |
| 8. Gọi external service | `src/delivery` |
| 9. Background job | `src/birthday/birthday-coupons.ts` |
| 10. Testing ứng dụng NestJS | `test/support` |
| 11. Logging và health check | `src/birthday/birthday.health.ts` |
| 12. Docker và CI | `smoke-test.sh` |

Các bảng nằm trong `sql/schema.sql`.
