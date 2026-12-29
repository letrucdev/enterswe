# Cafe exercises

The code of the Fresher level. The `examples` packages hold the code that the lessons explain, the other packages hold the solutions of the exercises.

| Package | Lesson |
|---|---|
| `basics`, `examples/menuboard`, `examples/basics` | The Java that Spring needs |
| `notify`, `examples/coffee`, `examples/pricing` | IoC and Dependency Injection |
| `config`, `examples/boot`, `examples/receipt` | How Spring Boot works |
| `menu`, `examples/web`, `examples/table` | REST API |
| `member`, `examples/checking`, `examples/reservation` | Validation and error handling |
| `sql/basics.sql`, `sql/` | SQL and database design |
| `order`, `examples/topping`, `examples/supply` | Spring Data JPA |
| `loyalty`, `examples/menuimport`, `examples/supply` | Service and Transaction |
| `loyalty`, `examples/cupprice`, `examples/table` | Testing |

```bash
docker compose up -d --wait
mvn spring-boot:run
mvn test      # no database needed
mvn verify    # adds the integration tests, needs docker compose up -d --wait
```

The database runs on port 5433 so that it does not clash with the `fresher-library-api` project.
