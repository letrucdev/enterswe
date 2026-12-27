# Cafe exercises, Junior

Code của level Junior. Package `examples` là code được giải thích trong bài, các package còn lại là lời giải bài thực hành.

| Bài học | Code trong bài | Lời giải |
|---|---|---|
| Thiết kế API tốt hơn | `examples/branch`, `examples/topup` | `sale` |
| Spring Security | `examples/kitchen` | `warehouse` |
| Đăng nhập bằng JWT | `examples/token` | `badge` |
| Phân quyền | `examples/review` | `giftcard` |
| JPA nâng cao | `examples/lot` | `menu` |
| Quan hệ và truy vấn phức tạp | `examples/tag`, `examples/revenue`, `sql/explain.sql` | `bestseller` |
| Gọi service bên ngoài | `examples/weather` | `delivery` |
| Việc nền | `examples/expiry` | `birthday` |
| Testcontainers | `TestcontainersConfiguration`, `examples/tag` | `TestCafeApplication` |
| Log và Actuator | `examples/trace` | `birthday` |
| Docker và CI | `Dockerfile` | `.github/workflows/ci.yml` |

```bash
docker compose up -d
mvn spring-boot:run
mvn test      # không cần database
mvn verify    # thêm integration test, Testcontainers tự tạo PostgreSQL trong Docker
```

Database của `compose.yaml` chạy ở cổng 5435. Máy không có Docker thì dùng PostgreSQL cài sẵn:

```bash
SPRING_PROFILES_ACTIVE=local-db TEST_DB_URL=jdbc:postgresql://localhost:5432/cafe_test mvn verify
```

Các tài khoản và khóa trong project này chỉ dùng để học.
