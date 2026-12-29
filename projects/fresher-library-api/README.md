# Library API

Practice project of the Fresher level: a REST API for lending books, written with Spec Driven Development.

## Requirements

JDK 21 or later, Maven 3.9 or later, Docker.

## Run

```bash
docker compose up -d --wait
mvn spring-boot:run
```

The API runs at http://localhost:8080.

## Tests

```bash
mvn test      # unit and web tests, no database needed
mvn verify    # adds the integration tests, needs docker compose up -d --wait
```

## Specification

- `specs/001-library-loans/spec.md`: requirements, business rules, acceptance criteria
- `specs/001-library-loans/plan.md`: technology and design decisions
- `specs/001-library-loans/tasks.md`: the task list in order
- `specs/001-library-loans/openapi.yaml`: the API contract
