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
| 2. Đường đi của một request | `src/slow-request` |
| 3. Đăng nhập bằng JWT | `src/badge` |
| 4. Phân quyền | `src/gift-card` |
| 5. Thiết kế API | `src/top-up` (ví dụ trong bài), `src/sale/sale.controller.ts` |
| 6. Ghi song song | `src/menu` |
| 7. Truy vấn và index | `sql/explain.sql` (ví dụ trong bài), `src/sale/sale-history.ts` |
| 8. Gọi service bên ngoài | `src/delivery` |
| 9. Việc nền | `src/birthday/birthday-coupons.ts` |
| 10. Kiểm thử | `test/support` |
| 11. Log và health check | `src/birthday/birthday.health.ts` |
| 12. Docker và CI | `smoke-test.sh` |

Các bảng nằm trong `sql/schema.sql`.
