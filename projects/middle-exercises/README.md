# Cafe exercises, Middle

Code của level Middle. Package `examples` là code được giải thích trong bài, các package còn lại là lời giải bài thực hành.

| Bài học | Code trong bài | Lời giải |
|---|---|---|
| OAuth 2.0 và OIDC | `examples/login` | `profile` |
| Kiến trúc module | `examples/tangled`, `examples/modular` | `examples/modular/loyalty` |
| DDD cơ bản | `examples/tab` | `reservation` |
| Cache | `examples/menu`, `CacheConfig` | `hours` |
| Hiệu năng truy vấn | `examples/history`, `sql/explain.sql` | `review` |
| Transaction và khóa nâng cao | `examples/wallet`, `examples/queue` | `roster` |
| Message broker | `examples/sales`, `KafkaConfig` | `beans` |
| Transactional outbox | `examples/outbox` | `member` |
| Resilience | `examples/supplier` | `promo` |
| Observability | `examples/roast` | `outboxlag` |
| Kiểm thử tải | `load/SalesSimulation` | `load/MenuSimulation` |
| Virtual thread | `examples/dashboard` | `pricecheck` |

```bash
docker compose up -d
mvn spring-boot:run
mvn test      # không cần database
mvn verify    # thêm integration test, Testcontainers tự tạo PostgreSQL, Kafka và Redis
```

Bài đăng nhập cần thêm dự án `middle-idp` đang chạy. Các cổng của `compose.yaml` khác với dự án bán vé, nên hai dự án chạy cùng lúc được.

Máy không có Docker thì dùng PostgreSQL cài sẵn, với database `cafe_test` và tài khoản `cafe`. Kafka và Redis chạy trong tiến trình test:

```bash
SPRING_PROFILES_ACTIVE=no-docker TEST_DB_URL=jdbc:postgresql://localhost:5432/cafe_test mvn verify
SPRING_PROFILES_ACTIVE=no-docker TEST_DB_URL=jdbc:postgresql://localhost:5432/cafe mvn spring-boot:test-run
```

Thử tải cần dữ liệu trong `sql/seed.sql` và ứng dụng đang chạy:

```bash
psql "postgresql://cafe:cafe@localhost:5437/cafe" -f sql/seed.sql
mvn gatling:test -Dgatling.simulationClass=com.example.cafe.load.SalesSimulation
```

Các tài khoản và khóa trong project này chỉ dùng để học.
