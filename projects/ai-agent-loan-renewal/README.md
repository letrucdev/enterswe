# Gia hạn phiếu mượn

Bài thực hành cuối mảng AI Agent. Đây là đặc tả của một tính năng mới cho dự án `fresher-library-api`, không phải một ứng dụng chạy riêng.

| Thư mục | Nội dung |
|---|---|
| `specs/002-loan-renewal` | Đặc tả và danh sách task, chép vào `specs/` của dự án |
| `claude` | Cấu hình mẫu cho Claude Code, đọc rồi chép vào `.claude/` của dự án |
| `solution/renewal.patch` | Một lời giải đã chạy test. Chỉ mở sau khi tự làm xong |

Áp lời giải vào một bản sạch của `fresher-library-api`:

```bash
git apply --ignore-whitespace duong-dan-toi/solution/renewal.patch
mvn verify
```

`mvn verify` cần PostgreSQL: chạy `docker compose up -d` trước.
