# Cafe exercises, Junior

The code of the Junior level. The `examples` packages hold the code that the lessons explain, the other packages hold the solutions of the exercises.

| Lesson | Code in the lesson | Solution |
|---|---|---|
| API design | `examples/apidesign`, `examples/branch`, `examples/topup` | `sale` |
| Spring Security | `examples/door`, `examples/kitchen` | `warehouse` |
| Authentication with JWT | `examples/jwtbasics`, `examples/token` | `badge` |
| Authorization | `examples/authzbasics`, `examples/review` | `giftcard` |
| Advanced JPA | `examples/jpabasics`, `examples/lot` | `menu` |
| Relations and complex queries | `examples/report`, `examples/tag`, `examples/revenue`, `sql/report`, `sql/explain.sql` | `bestseller` |
| Calling external services | `examples/remote`, `examples/weather` | `delivery` |
| Background jobs | `examples/schedule`, `examples/expiry`, `sql/jobs` | `birthday` |
| Testcontainers | `examples/containers`, `TestcontainersConfiguration`, `examples/tag` | `TestCafeApplication` |
| Logging and Actuator | `examples/logs`, `examples/trace` | `birthday` |
| Docker and CI | `docker-demo`, `Dockerfile` | `.github/workflows/ci.yml` |

```bash
docker compose up -d --wait
mvn spring-boot:run
mvn test      # no database needed
mvn verify    # also integration tests, Testcontainers creates PostgreSQL in Docker
```

The database of `compose.yaml` runs on port 5435. On a machine without Docker, use an installed PostgreSQL:

```bash
SPRING_PROFILES_ACTIVE=local-db TEST_DB_URL=jdbc:postgresql://localhost:5432/cafe_test mvn verify
```

A variable written in front of a command, as above, works in Git Bash, macOS and Linux. In PowerShell, set each variable first and then run the command, for example `$env:SPRING_PROFILES_ACTIVE = "local-db"`.

The accounts and keys in this project are for learning only.
