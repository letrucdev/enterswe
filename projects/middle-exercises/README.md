# Cafe exercises, Middle

Code của level Middle. Package `examples` là code được giải thích trong bài, các package còn lại là lời giải bài thực hành.

| Bài học | Code trong bài | Lời giải |
|---|---|---|
| OAuth 2.0 và OIDC | `examples/pkce`, `examples/login` | `profile` |
| Modular monolith | `examples/border`, `examples/bell`, `examples/tangled`, `examples/modular` | `examples/modular/loyalty` |
| DDD cơ bản | `examples/tray`, `examples/tab` | `reservation` |
| Cache | `examples/firstcache`, `examples/menu`, `CacheConfig` | `hours` |
| Query performance | `sql/first-index.sql`, `sql/first-pages.sql`, `sql/first-search.sql`, `examples/history`, `sql/explain.sql` | `review` |
| Isolation level và locking | `sql/two-windows.sql`, `examples/wallet`, `examples/queue` | `roster` |
| Message broker | `examples/calls`, `examples/sales`, `KafkaConfig` | `beans` |
| Transactional outbox | `examples/handover`, `sql/outbox.sql`, `examples/outbox` | `member` |
| Resilience | `examples/steady`, `examples/supplier` | `promo` |
| Observability | `examples/meters`, `examples/roast` | `outboxlag` |
| Load testing | `examples/percentile`, `load/SalesSimulation` | `load/MenuSimulation` |
| Virtual thread | `examples/threads`, `examples/dashboard` | `pricecheck` |

```bash
docker compose up -d --wait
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

Biến đặt ở đầu lệnh như trên dùng cho Git Bash, macOS và Linux. Trong PowerShell, đặt từng biến trước rồi mới chạy lệnh, ví dụ `$env:SPRING_PROFILES_ACTIVE = "no-docker"`.

Thử tải cần dữ liệu trong `sql/seed.sql` và ứng dụng đang chạy:

```bash
psql "postgresql://cafe:cafe@localhost:5437/cafe" -f sql/seed.sql
mvn gatling:test "-Dgatling.simulationClass=com.example.cafe.load.SalesSimulation"
```

Các tài khoản và khóa trong project này chỉ dùng để học.
