# 1. The revenue report stays in the application, with its own table

Date: 2026-10-05. Status: accepted.

## Context

The owner of the cafe wants to see the revenue of each day. Today's query scans the receipts table, takes 4 seconds and slows down selling at busy hours. One team of three people looks after the whole application. Numbers that are a few seconds late are fine.

## Decision

The `report` module stays in the existing application. It listens to the `SaleClosed` event and adds up into its own `daily_revenue` table. It does not read the receipts table.

## Options considered

- **Split it into a service.** One more thing to deploy and to watch, for three people. Nobody needs to deploy the report on its own.
- **Query a read-only copy.** Selling is no longer slowed down, but the query still takes 4 seconds and the report depends on the structure of the receipts table.

## Consequences

- The report reads one row for each day.
- A receipt that is changed after it was closed must publish another event, or the numbers drift.
- It can be split out later, because the module knows only one event. `ArchitectureTest` keeps it that way.

## When to look again

There is a team of its own for reports, or reports need a deploy schedule that differs from the one of selling.
