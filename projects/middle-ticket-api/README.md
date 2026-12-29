# Ticket API

The Middle level practice project: a REST API that sells event tickets, holds them for 10 minutes, takes payment through a payment gateway and issues tickets through Kafka.

## Requirements

JDK 21 or later, Maven 3.9 or later, Docker.

## Run

The application needs an identity provider. Run the `middle-idp` project in another window, then:

```bash
docker compose up -d --wait
export PAYMENT_WEBHOOK_SECRET=$(openssl rand -hex 32)
mvn spring-boot:run
```

In PowerShell:

```powershell
docker compose up -d --wait
$bytes = New-Object byte[] 32
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
$env:PAYMENT_WEBHOOK_SECRET = [Convert]::ToBase64String($bytes)
mvn spring-boot:run
```

The API runs at http://localhost:8080. Get a token at http://localhost:9000.

On a machine without Docker but with PostgreSQL, run it with a Kafka and a Redis that live inside the process:

```bash
SPRING_PROFILES_ACTIVE=no-docker TEST_DB_URL=jdbc:postgresql://localhost:5432/tickets_test mvn spring-boot:test-run
```

A variable written in front of a command, as above, works in Git Bash, macOS and Linux. In PowerShell, set each variable first and then run the command, for example `$env:SPRING_PROFILES_ACTIVE = "no-docker"`.

This way uses the webhook key `test-only-secret`.

## Metrics, traces and logs

```bash
docker compose --profile observability up -d
OTLP_ENABLED=true TRACE_SAMPLING=1 mvn spring-boot:run
```

Open Grafana at http://localhost:3000.

## Act as the payment gateway

When `PAYMENT_GATEWAY_URL` is empty, the application uses a fake payment gateway. The payment reference of order 1 is `fake-1`. Send a success notification with bash:

```bash
body='{"id":"n-1","paymentRef":"fake-1","status":"SUCCEEDED","amount":200000}'
signature=$(printf '%s' "$body" | openssl dgst -sha256 -hmac "$PAYMENT_WEBHOOK_SECRET" | sed 's/^.* //')
curl -i http://localhost:8080/api/v1/payment-notifications \
  -H "Content-Type: application/json" -H "X-Signature: $signature" -d "$body"
```

## Tests

```bash
mvn test      # unit tests and the module boundary check
mvn verify    # also runs the integration tests, Testcontainers starts PostgreSQL, Kafka and Redis
```

On a machine without Docker, use an installed PostgreSQL with the database `tickets_test` and the account `tickets`:

```bash
SPRING_PROFILES_ACTIVE=no-docker TEST_DB_URL=jdbc:postgresql://localhost:5432/tickets_test mvn verify
```

## Load test

The scenario plays the part of the identity provider on port 9000, so stop `middle-idp` first. The application must be running.

```bash
mvn gatling:test
```

The results are in `target/gatling`.

## Specification

- `specs/001-ticket-sales/spec.md`: requirements, business rules, acceptance criteria
- `specs/001-ticket-sales/plan.md`: technology and design decisions
- `specs/001-ticket-sales/tasks.md`: the work list in order
- `specs/001-ticket-sales/openapi.yaml`: the API contract
