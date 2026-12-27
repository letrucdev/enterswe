# Cafe exercises

Lời giải các bài thực hành level Fresher. Mỗi package ứng với một bài học.

| Package | Bài học |
|---|---|
| `basics` | Java cần cho Spring |
| `notify` | IoC và Dependency Injection |
| `config` | Spring Boot hoạt động thế nào |
| `menu` | REST API |
| `member` | Validation và xử lý lỗi |
| `sql/` | SQL và thiết kế bảng |
| `order` | Spring Data JPA |
| `loyalty` | Service và Transaction, Kiểm thử |

```bash
docker compose up -d
mvn spring-boot:run
mvn test
mvn verify
```

Database chạy ở cổng 5433 để không trùng với dự án `fresher-library-api`.
