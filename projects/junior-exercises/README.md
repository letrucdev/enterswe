# Cafe exercises, Junior

Code của level Junior. Package `examples` là code được giải thích trong bài, các package còn lại là lời giải bài thực hành.

| Bài học | Code trong bài | Lời giải |
|---|---|---|
| API design | `examples/apidesign`, `examples/branch`, `examples/topup` | `sale` |
| Spring Security | `examples/door`, `examples/kitchen` | `warehouse` |
| Authentication bằng JWT | `examples/jwtbasics`, `examples/token` | `badge` |
| Authorization | `examples/authzbasics`, `examples/review` | `giftcard` |
| JPA nâng cao | `examples/jpabasics`, `examples/lot` | `menu` |
| Relation và query phức tạp | `examples/report`, `examples/tag`, `examples/revenue`, `sql/report`, `sql/explain.sql` | `bestseller` |
| Gọi external service | `examples/remote`, `examples/weather` | `delivery` |
| Background job | `examples/schedule`, `examples/expiry`, `sql/jobs` | `birthday` |
| Testcontainers | `examples/containers`, `TestcontainersConfiguration`, `examples/tag` | `TestCafeApplication` |
| Logging và Actuator | `examples/logs`, `examples/trace` | `birthday` |
| Docker và CI | `docker-demo`, `Dockerfile` | `.github/workflows/ci.yml` |

```bash
docker compose up -d --wait
mvn spring-boot:run
mvn test      # không cần database
mvn verify    # thêm integration test, Testcontainers tự tạo PostgreSQL trong Docker
```

Database của `compose.yaml` chạy ở cổng 5435. Máy không có Docker thì dùng PostgreSQL cài sẵn:

```bash
SPRING_PROFILES_ACTIVE=local-db TEST_DB_URL=jdbc:postgresql://localhost:5432/cafe_test mvn verify
```

Biến đặt ở đầu lệnh như trên dùng cho Git Bash, macOS và Linux. Trong PowerShell, đặt từng biến trước rồi mới chạy lệnh, ví dụ `$env:SPRING_PROFILES_ACTIVE = "local-db"`.

Các tài khoản và khóa trong project này chỉ dùng để học.
