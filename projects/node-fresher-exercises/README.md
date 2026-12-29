# Node.js Fresher exercises

Examples and solutions of the nine lessons, all set in a cafe.

```bash
npm ci
npm test                  # no database needed
docker compose up -d --wait
npm run verify            # lint, type check and every test
```

Examples without decorators run directly, for example `node src/async/race.ts`.

The integration tests drop and create the tables in the database `cafe` on port 5434. Change its address with the variable `TEST_DATABASE_URL`.
