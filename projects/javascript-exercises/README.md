# Bài tập JavaScript và TypeScript

Ví dụ và lời giải của sáu bài học, cùng bối cảnh một quán cà phê.

```bash
npm ci
npm test            # mọi test
npm run verify      # lint, kiểm tra kiểu và mọi test
```

Cần Node.js 26 LTS, tối thiểu 24.12. Không cần database hay Docker.

| Thư mục | Nội dung |
|---|---|
| `src/examples` | Ví dụ nhỏ trong phần Lý thuyết, mỗi bài một thư mục |
| `src/cafe` | Code được đọc ở phần Giải thích code |
| `src/solutions` | Lời giải bài thực hành chính |
| `test` | Test của ví dụ (`test/examples`) và của bài thực hành (`test/solutions`) |

Ví dụ chạy thẳng được, chẳng hạn `node src/examples/05-async/await.js`. File `.ts` của bài 6 cũng vậy.

Làm bài thực hành: xóa phần thân trong file của `src/solutions`, viết lại, rồi chạy test của bài đó, ví dụ `npx vitest run test/solutions/01-types.test.js`. Bài 6 thì xóa toàn bộ nội dung `checkout.ts`, vì bạn tự viết cả các kiểu.
