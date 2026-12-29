# Cafe exercises

Code của level Fresher. Package `examples` là code được giải thích trong bài, các package còn lại là lời giải bài thực hành.

| Package | Bài học |
|---|---|
| `basics`, `examples/menuboard`, `examples/basics` | Java cần cho Spring |
| `notify`, `examples/coffee`, `examples/pricing` | IoC và Dependency Injection |
| `config`, `examples/boot`, `examples/receipt` | Spring Boot hoạt động thế nào |
| `menu`, `examples/web`, `examples/table` | REST API |
| `member`, `examples/checking`, `examples/reservation` | Validation và error handling |
| `sql/basics.sql`, `sql/` | SQL và database design |
| `order`, `examples/topping`, `examples/supply` | Spring Data JPA |
| `loyalty`, `examples/menuimport`, `examples/supply` | Service và Transaction |
| `loyalty`, `examples/cupprice`, `examples/table` | Testing |

```bash
docker compose up -d --wait
mvn spring-boot:run
mvn test      # không cần database
mvn verify    # thêm integration test, cần docker compose up -d --wait
```

Database chạy ở cổng 5433 để không trùng với dự án `fresher-library-api`.
