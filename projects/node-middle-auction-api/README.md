# Auction API (NestJS)

The Middle practice project of the Node.js track: an online auction API with deposits, prices that update at once for everybody watching, and timed work. It can run on several servers at once.

## Requirements

Node.js 26 or newer, Docker.

## Run

```bash
docker compose up -d --wait
npm ci
cp .env.example .env
npm start
```

Before `npm start`, open `.env` and fill in `AUCTION_WEBHOOK_SECRET`, made with `node -e "console.log(crypto.randomBytes(32).toString('hex'))"`.

Keycloak needs about half a minute to start. The application runs the migrations and creates the Kafka topics itself.

Open http://localhost:8080 to try it on the HTML page. There are four accounts, each with a password equal to its name: `seller` to create auctions, `lan` and `minh` to bid, `admin` with the `ADMIN` role. Use two browsers to see the price change on both sides. These accounts are only for your machine.

`.env` already has `AUCTION_FAKE_PAYMENTS=true`: a fake payment gateway accepts every payment, you only press "Pay".

While writing code, open two terminals: `npm run build:watch` and `npm run dev`.

If another program already uses port 8080, change `PORT` in `.env` and the address of the `auction-web` client in `docker/keycloak/realm.json`, then run `docker compose up -d --force-recreate keycloak`.

## Traces and metrics

```bash
docker compose --profile observability up -d
```

Remove the `#` before `OTEL_EXPORTER_OTLP_ENDPOINT` in `.env` and start the application again. Grafana is at http://localhost:3000, account `admin`, password `admin`. Take a `trace_id` from the log to find the trace in Tempo.

## Tests

```bash
npm test                    # unit tests, no Docker needed
npm run test:integration    # Testcontainers creates PostgreSQL, Redis and Kafka
npm run verify              # lint, type check, all tests and build
```

One test file really stops Redis and Kafka and starts them again, so the whole suite takes a few minutes.

## Load test

You need [k6](https://k6.io). The script makes its own tokens, so the application has to trust its issuer instead of Keycloak. Run in this order, and leave the first and the second command running in their terminals:

```bash
OIDC_ISSUER=http://localhost:9100/realms/auction npm start
node --env-file=.env load/seed.mjs      # wait for the "Ready" line, leave it running
k6 run load/bidding.js                  # 200 read requests and 50 bids per second
node load/watchers.mjs                  # 1,000 people watching one auction
```

Setting a variable in front of a command, as above, works in Git Bash, macOS and Linux. In PowerShell, set each variable first and then run the command, for example `$env:OIDC_ISSUER = "http://localhost:9100/realms/auction"`.

Each run of `seed.mjs` makes new keys, so restart the application before you run it again.

## Specification documents

- `specs/001-auctions/spec.md`: requirements, business rules, acceptance criteria
- `specs/001-auctions/plan.md`: technology and design decisions
- `specs/001-auctions/tasks.md`: the tasks in order
- `specs/001-auctions/openapi.yaml`: the API contract
- `specs/001-auctions/realtime.md`: the contract of the realtime channel
