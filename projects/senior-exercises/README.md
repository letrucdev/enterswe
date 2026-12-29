# Cafe exercises, Senior

The code of the Senior level. The `examples` packages are the code that the lessons explain, the other packages are solutions to the practice exercises. Lessons 5 to 9 also use the code of the `senior-delivery-platform` project.

| Lesson | Code in the lesson | Solution |
|---|---|---|
| Architecture and trade-offs | `docs/examples`, `docs/adr/0001`, `examples/onerule`, `examples/report` | `docs/adr/0002` |
| Service boundaries | `examples/threeorders`, `examples/supplier`, `examples/till` | `partner` |
| Distributed data and sagas | `examples/firstsaga`, `examples/catering` | `workshop` |
| CQRS and event sourcing | `examples/firstevents`, `examples/giftcard` | `cardreport` |
| Contracts between services | `examples/firstcontract`, `senior-delivery-platform` | `pricefeed` |
| System security | `examples/firstsecurity`, `senior-delivery-platform` | `signing` |
| Kubernetes | `k8s/menu`, `senior-delivery-platform` | `k8s/after.yaml` |
| Zero-downtime deployment | `sql/zero-downtime`, `senior-delivery-platform` | `hours`, `db/hours` |
| SLOs and operations | `examples/budget`, `ops/menu`, `senior-delivery-platform` | `slo`, `ops/alerts.yaml`, `docs/postmortem.md` |
| JVM and performance | `examples/memory`, `examples/profiling` | `stocktake` |
| Extending Spring with starters | `com.example.welcome`, `examples/table`, `request-log-spring-boot-starter` | `once-only-spring-boot-starter` |
| Technical leadership | `docs/examples`, `examples/points` | `points`, `docs/review-points.md` |

```bash
mvn test      # no database needed
mvn verify    # also runs the integration tests, Testcontainers creates PostgreSQL itself
```

On a machine without Docker, use an installed PostgreSQL, with a database `cafe_senior_test` and an account `cafe`:

```bash
SPRING_PROFILES_ACTIVE=no-docker TEST_DB_URL=jdbc:postgresql://localhost:5432/cafe_senior_test mvn verify
```

Setting variables in front of a command like this works in Git Bash, on macOS and on Linux. In PowerShell, set each variable first and then run the command, for example `$env:SPRING_PROFILES_ACTIVE = "no-docker"`.

## The table of once-only-spring-boot-starter

```sql
CREATE TABLE seen_key (
    key     VARCHAR(400) PRIMARY KEY,
    seen_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

An application without a database declares its own `SeenKeys` bean.
