# Cafe exercises

Code của level Fresher. Package `examples` là code được giải thích trong bài, các package còn lại là lời giải bài thực hành.

| Package | Bài học |
|---|---|
| `basics` | Java cần cho Spring |
| `notify` | IoC và Dependency Injection |
| `config` | Spring Boot hoạt động thế nào |
| `menu` | REST API |
| `member` | Validation và error handling |
| `sql/` | SQL và database design |
| `order` | Spring Data JPA |
| `loyalty` | Service và Transaction, Testing |

```bash
docker compose up -d
mvn spring-boot:run
mvn test      # không cần database
mvn verify    # thêm integration test, cần docker compose up -d
```

Database chạy ở cổng 5433 để không trùng với dự án `fresher-library-api`.
