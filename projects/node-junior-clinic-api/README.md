# Clinic API (NestJS)

Practice project of the Junior level of the Node.js track: a REST API to book clinic appointments, with login, authorization and reminders. Same specification as the Spring Boot project `junior-clinic-api`.

## Requirements

Node.js 26 or later, Docker.

## Run

The application needs a key to sign tokens and has no default key.

```bash
docker compose up -d --wait
npm ci
cp .env.example .env
npm start
```

Before you run `npm start`, open `.env` and fill in:

- `CLINIC_JWT_SECRET`: create it with `node -e "console.log(crypto.randomBytes(32).toString('base64'))"`
- `CLINIC_FIRST_RECEPTIONIST_EMAIL` and `CLINIC_FIRST_RECEPTIONIST_PASSWORD`: create the first receptionist account, needed only on the first run

The API runs at http://localhost:8080. The application runs the migrations itself when it starts.

While you write code, open two terminals: `npm run build:watch` and `npm run dev`.

## Tests

```bash
npm test                    # unit tests, no database needed
npm run test:integration    # Testcontainers creates PostgreSQL in Docker
npm run verify              # lint, type check, every test and the build
```

To use a PostgreSQL you already have, set `TEST_DATABASE_URL`. The tests delete everything in that database:

```bash
TEST_DATABASE_URL=postgres://clinic:clinic@localhost:5434/clinic_test npm run test:integration
```

A variable set in front of a command, as above, works in Git Bash, macOS and Linux. In PowerShell, set each variable first and then run the command, for example `$env:TEST_DATABASE_URL = "postgres://clinic:clinic@localhost:5434/clinic_test"`.

If you change `tsconfig.json` and the tests still report the old error, run `npx vitest --clearCache`.

## Specification documents

- `specs/001-appointments/spec.md`: requirements, business rules, acceptance criteria
- `specs/001-appointments/plan.md`: technology and design decisions
- `specs/001-appointments/tasks.md`: the work in order
- `specs/001-appointments/openapi.yaml`: API contract
