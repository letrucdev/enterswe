# 0001. Split part by part instead of rewriting

- Status: accepted
- Date: 2027-01-04

## Context

Three teams change one application. The tracking page is read dozens of times more often than deliveries are placed, and it has choked the shared database before. Finding couriers changes every week, while placing deliveries changes once every few months. There is no time slot in which the system may stop.

## Options considered

1. **Keep it, split it into modules inside.** The cheapest, and it solves people changing the same code. It does not stop the tracking page from choking the database of placing deliveries.
2. **Rewrite it as several services and switch once.** Every feature must be redone before the first benefit shows, and the day of the switch is very risky.
3. **Split part by part.** Each step is small, has its own benefit and can mostly be rolled back. Extra migration code has to be kept for a few months.

## Decision

We split part by part. Tracking goes first because it only reads, a mistake there loses no money, and it caused the incident. Dispatching goes second. Placing deliveries and the wallet stay and become `order-service`.

## Consequences

- During the move, some logic exists in two places. The old part is gathered in the `legacy` package so that it can be deleted at once.
- Kafka, a gateway and three databases must be operated. If the company had only one team, option 1 would be better.
- The data on the tracking page is a few seconds behind the deliveries.
