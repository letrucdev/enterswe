# Library API (Express)

Dự án thực hành level Fresher của mảng Node.js: REST API mượn trả sách, viết theo Spec Driven Development. Cùng đặc tả với dự án Spring Boot `fresher-library-api`.

## Yêu cầu

Node.js 24.12 trở lên (khuyên dùng 26 LTS), Docker.

## Chạy

```bash
docker compose up -d --wait
npm ci
npm run build
npm start
```

API chạy tại http://localhost:8080. Ứng dụng tự chạy migration lúc khởi động. Muốn đổi cấu hình thì chép `.env.example` thành `.env`.

Khi đang viết code, mở hai terminal: `npm run build:watch` và `npm run dev`.

## Kiểm thử

```bash
npm test                    # unit test và web test, không cần database
npm run test:integration    # cần docker compose up -d --wait
npm run verify              # lint, kiểm tra kiểu, mọi test và build
```

Integration test xóa sạch database `library_test`. Đổi địa chỉ bằng biến `TEST_DATABASE_URL`.

Sửa `tsconfig.json` mà test vẫn báo lỗi cũ thì chạy `npx vitest --clearCache`.

## Tài liệu đặc tả

- `specs/001-library-loans/spec.md`: yêu cầu, quy tắc nghiệp vụ, tiêu chí nghiệm thu
- `specs/001-library-loans/plan.md`: công nghệ và quyết định thiết kế
- `specs/001-library-loans/tasks.md`: danh sách việc theo thứ tự
- `specs/001-library-loans/openapi.yaml`: hợp đồng API
