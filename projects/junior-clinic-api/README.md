# Clinic API

Practice project of the Junior level: a REST API for booking clinic appointments, with login, authorization and reminders.

## Requirements

JDK 21 or later, Maven 3.9 or later, Docker.

## Run

The application needs a key to sign tokens and has no default key. Create one and put it in an environment variable.

```bash
docker compose up -d --wait
export CLINIC_JWT_SECRET=$(openssl rand -base64 32)
export CLINIC_FIRSTRECEPTIONIST_EMAIL=reception@example.com
export CLINIC_FIRSTRECEPTIONIST_PASSWORD=change-this-password
mvn spring-boot:run
```

In PowerShell:

```powershell
$bytes = New-Object byte[] 32
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
$env:CLINIC_JWT_SECRET = [Convert]::ToBase64String($bytes)
$env:CLINIC_FIRSTRECEPTIONIST_EMAIL = "reception@example.com"
$env:CLINIC_FIRSTRECEPTIONIST_PASSWORD = "change-this-password"
mvn spring-boot:run
```

The API runs at http://localhost:8080. The two `FIRSTRECEPTIONIST` variables create the first receptionist account and are needed only for the first run.

## Tests

```bash
mvn test      # unit tests, no database needed
mvn verify    # also integration tests, Testcontainers creates PostgreSQL in Docker
```

On a machine without Docker, use an installed PostgreSQL with the database `clinic_test` and the account `clinic`:

```bash
SPRING_PROFILES_ACTIVE=local-db TEST_DB_URL=jdbc:postgresql://localhost:5432/clinic_test mvn verify
```

A variable written in front of a command, as above, works in Git Bash, macOS and Linux. In PowerShell, set each variable first and then run the command, for example `$env:SPRING_PROFILES_ACTIVE = "local-db"`.

## Specification

- `specs/001-appointments/spec.md`: requirements, business rules, acceptance criteria
- `specs/001-appointments/plan.md`: technology and design decisions
- `specs/001-appointments/tasks.md`: the tasks in order
- `specs/001-appointments/openapi.yaml`: the API contract
