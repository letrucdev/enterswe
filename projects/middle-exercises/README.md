# Cafe exercises, Middle

The code of the Middle level. The `examples` package holds the code that the lessons explain, the other packages are the solutions of the exercises.

| Lesson | Code in the lesson | Solution |
|---|---|---|
| OAuth 2.0 and OIDC | `examples/pkce`, `examples/login` | `profile` |
| Modular monolith | `examples/border`, `examples/bell`, `examples/tangled`, `examples/modular` | `examples/modular/loyalty` |
| DDD basics | `examples/tray`, `examples/tab` | `reservation` |
| Cache | `examples/firstcache`, `examples/menu`, `CacheConfig` | `hours` |
| Query performance | `sql/first-index.sql`, `sql/first-pages.sql`, `sql/first-search.sql`, `examples/history`, `sql/explain.sql` | `review` |
| Isolation levels and locking | `sql/two-windows.sql`, `examples/wallet`, `examples/queue` | `roster` |
| Message broker | `examples/calls`, `examples/sales`, `KafkaConfig` | `beans` |
| Transactional outbox | `examples/handover`, `sql/outbox.sql`, `examples/outbox` | `member` |
| Resilience | `examples/steady`, `examples/supplier` | `promo` |
| Observability | `examples/meters`, `examples/roast` | `outboxlag` |
| Load testing | `examples/percentile`, `load/SalesSimulation` | `load/MenuSimulation` |
| Virtual threads | `examples/threads`, `examples/dashboard` | `pricecheck` |

```bash
docker compose up -d --wait
mvn spring-boot:run
mvn test      # needs no database
mvn verify    # also runs the integration tests, Testcontainers starts PostgreSQL, Kafka and Redis
```

The login lesson also needs the `middle-idp` project to be running. The ports in `compose.yaml` differ from those of the ticket sales project, so both projects can run at the same time.

On a machine without Docker, use an installed PostgreSQL with the database `cafe_test` and the account `cafe`. Kafka and Redis then run inside the test process:

```bash
SPRING_PROFILES_ACTIVE=no-docker TEST_DB_URL=jdbc:postgresql://localhost:5432/cafe_test mvn verify
SPRING_PROFILES_ACTIVE=no-docker TEST_DB_URL=jdbc:postgresql://localhost:5432/cafe mvn spring-boot:test-run
```

A variable written in front of a command, as above, works in Git Bash, macOS and Linux. In PowerShell, set each variable first and then run the command, for example `$env:SPRING_PROFILES_ACTIVE = "no-docker"`.

The load tests need the data of `sql/seed.sql` and a running application:

```bash
psql "postgresql://cafe:cafe@localhost:5437/cafe" -f sql/seed.sql
mvn gatling:test "-Dgatling.simulationClass=com.example.cafe.load.SalesSimulation"
```

The accounts and keys of this project are for learning only.
