# Delivery platform

The practice project of the Senior level: split a running delivery application into three services without customers noticing.

| Folder | Content |
|---|---|
| `monolith` | The application at the start |
| `order-service` | Deliveries, wallets, saga orchestration. The `legacy` package is the migration code |
| `dispatch-service` | Couriers, finding couriers, locations over gRPC |
| `tracking-service` | The tracking page, reads from its own copy |
| `gateway` | The only address clients know |
| `platform-spring-boot-starter` | Outbox, inbox, error format, roles |
| `dispatch-api` | The gRPC contract |
| `pacts` | Message contracts, written by the consumers |
| `system-tests` | Runs the real services: migration under load, fault injection, load test |
| `k8s`, `ops` | Manifests, alerts, runbooks |

## Requirements

JDK 21 or later, Maven 3.9 or later, Docker.

## Run the split system

The services need an identity provider. Run the `middle-idp` project in another window, then:

```bash
docker compose up -d --wait
mvn package -DskipTests
```

Each command below runs in its own window:

```bash
java -jar order-service/target/order-service-1.0.0.jar
java -jar dispatch-service/target/dispatch-service-1.0.0.jar
DISPATCH_CLIENT_SECRET=tracking-service java -jar tracking-service/target/tracking-service-1.0.0.jar
java -jar gateway/target/gateway-1.0.0.jar
```

In PowerShell, set the variable first and then run: `$env:DISPATCH_CLIENT_SECRET = "tracking-service"`.

Clients call http://localhost:8080. Get a token at http://localhost:9000 as `an`, `courier1` or `operator`, the password is the same as the name. Top up a wallet with the token of `operator`, calling `order-service` directly:

```bash
curl -X POST http://localhost:8081/api/v1/wallets/an/top-ups \
  -H "Authorization: Bearer $OPERATOR" -H "Idempotency-Key: $(uuidgen)" \
  -H "Content-Type: application/json" -d '{"amount": 500000}'
```

## Walk through the migration steps again

Start with an empty database (`docker compose down -v`), run `monolith` with `PORT=8081`, then follow the table in `specs/001-split-monolith/plan.md`. `order-service` runs with `SPRING_PROFILES_ACTIVE=migration` in steps 1 to 3, drops that profile in step 4, and only in step 5 gets `FLYWAY_LOCATIONS=classpath:db/migration,classpath:db/contract`. Keep this variable from then on. The gateway is redirected with `ORDER_URL`, `COURIERS_URL` and `TRACKING_URL`.

The test `MigrationUnderTrafficIT` does exactly these steps.

## Testing

```bash
mvn test                        # unit tests, contract tests, manifest checks
mvn verify                      # also runs integration tests and whole-system tests
mvn verify -Pload -DskipTests -DskipITs   # load test, results in system-tests/target/gatling
```

Do not add `-T` to build in parallel: the modules read and write the same `pacts` folder, so contract tests can fail at random.

On a machine without Docker, use an installed PostgreSQL, with an account `delivery` and the empty databases `monolith_test`, `order_test`, `dispatch_test`, `tracking_test`, `system_orders`, `system_dispatch`, `system_tracking`. The tests wipe the three `system_*` databases on every run.

```bash
SPRING_PROFILES_ACTIVE=no-docker TEST_DB_HOST=localhost:5432 mvn verify
```

Setting variables in front of a command like this works in Git Bash, on macOS and on Linux. In PowerShell, set each variable first and then run the command, for example `$env:SPRING_PROFILES_ACTIVE = "no-docker"`.

## Deploy to Kubernetes

```bash
kubectl create namespace delivery
kubectl -n delivery create secret generic order-service \
  --from-file=spring.datasource.username=username.txt --from-file=spring.datasource.password=password.txt
kubectl apply -k k8s
```

Each service has a secret with its own name. `tracking-service` also has the key `spring.security.oauth2.client.registration.dispatch.client-secret`. The addresses in `k8s` are examples, replace them with your own.
