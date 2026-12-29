# Bài tập Node.js Fresher

Ví dụ và lời giải của chín bài học, cùng bối cảnh một quán cà phê.

```bash
npm ci
npm test                  # không cần database
docker compose up -d --wait
npm run verify            # lint, kiểm tra kiểu và mọi test
```

Ví dụ không dùng decorator chạy thẳng được, ví dụ `node src/async/race.ts`.

Integration test xóa và tạo lại các bảng trong database `cafe` ở cổng 5434. Đổi địa chỉ bằng biến `TEST_DATABASE_URL`.
