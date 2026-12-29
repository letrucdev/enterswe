# Cafe exercises, Senior

Code của level Senior. Package `examples` là code được giải thích trong bài, các package còn lại là lời giải bài thực hành. Bài 5 tới bài 9 còn dùng code của dự án `senior-delivery-platform`.

| Bài học | Code trong bài | Lời giải |
|---|---|---|
| Architecture và trade-off | `docs/examples`, `docs/adr/0001`, `examples/onerule`, `examples/report` | `docs/adr/0002` |
| Service boundary | `examples/threeorders`, `examples/supplier`, `examples/till` | `partner` |
| Distributed data và saga | `examples/firstsaga`, `examples/catering` | `workshop` |
| CQRS và event sourcing | `examples/firstevents`, `examples/giftcard` | `cardreport` |
| Contract giữa các service | `examples/firstcontract`, `senior-delivery-platform` | `pricefeed` |
| System security | `examples/firstsecurity`, `senior-delivery-platform` | `signing` |
| Kubernetes | `k8s/menu`, `senior-delivery-platform` | `k8s/after.yaml` |
| Zero-downtime deployment | `sql/zero-downtime`, `senior-delivery-platform` | `hours`, `db/hours` |
| SLO và vận hành | `examples/budget`, `ops/menu`, `senior-delivery-platform` | `slo`, `ops/alerts.yaml`, `docs/postmortem.md` |
| JVM và performance | `examples/memory`, `examples/profiling` | `stocktake` |
| Mở rộng Spring bằng starter | `com.example.welcome`, `examples/table`, `request-log-spring-boot-starter` | `once-only-spring-boot-starter` |
| Technical leadership | `docs/examples`, `examples/points` | `points`, `docs/review-points.md` |

```bash
mvn test      # không cần database
mvn verify    # thêm integration test, Testcontainers tự tạo PostgreSQL
```

Máy không có Docker thì dùng PostgreSQL cài sẵn, với database `cafe_senior_test` và tài khoản `cafe`:

```bash
SPRING_PROFILES_ACTIVE=no-docker TEST_DB_URL=jdbc:postgresql://localhost:5432/cafe_senior_test mvn verify
```

Biến đặt ở đầu lệnh như trên dùng cho Git Bash, macOS và Linux. Trong PowerShell, đặt từng biến trước rồi mới chạy lệnh, ví dụ `$env:SPRING_PROFILES_ACTIVE = "no-docker"`.

## Bảng của once-only-spring-boot-starter

```sql
CREATE TABLE seen_key (
    key     VARCHAR(400) PRIMARY KEY,
    seen_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

Ứng dụng không dùng database thì tự khai báo một bean `SeenKeys`.
