# Library API (Express)

Practice project of the Fresher level in the Node.js track: a REST API for lending books, written with Spec Driven Development. It has the same specification as the Spring Boot project `fresher-library-api`.

## Requirements

Node.js 24.12 or later (26 LTS is recommended), Docker.

## Run

```bash
docker compose up -d --wait
npm ci
npm run build
npm start
```

The API runs at http://localhost:8080. The application runs the migrations when it starts. To change the configuration, copy `.env.example` to `.env`.

While you write code, open two terminals: `npm run build:watch` and `npm run dev`.

## Tests

```bash
npm test                    # unit and web tests, no database needed
npm run test:integration    # needs docker compose up -d --wait
npm run verify              # lint, type check, every test and build
```

The integration tests empty the database `library_test`. Change its address with the variable `TEST_DATABASE_URL`.

If you change `tsconfig.json` and the tests still report the old error, run `npx vitest --clearCache`.

## Specification

- `specs/001-library-loans/spec.md`: requirements, business rules, acceptance criteria
- `specs/001-library-loans/plan.md`: technology and design decisions
- `specs/001-library-loans/tasks.md`: the task list in order
- `specs/001-library-loans/openapi.yaml`: the API contract
