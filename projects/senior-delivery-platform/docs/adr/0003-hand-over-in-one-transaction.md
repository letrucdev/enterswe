# 0003. Hand over dispatching in one transaction

- Status: accepted
- Date: 2027-01-18

## Context

When the dispatcher changes, there are waiting deliveries and couriers in the middle of a delivery. Several instances of `order-service` run at the same time, so a flag in a configuration file would at some point be on in one instance and off in another. Then both sides assign the same delivery.

## Options considered

1. **A flag in the configuration, deploy again.** For a while both ways run side by side.
2. **Write to both places, then compare.** Safe when it is only data. Here both sides make decisions, so they would make two different ones.
3. **A flag in the database, changed in the same transaction as the handover of the data.**

## Decision

We keep the flag in the `dispatch_owner` table. Every operation of the old dispatching locks this row in shared mode. The handover command locks it exclusively, changes the flag, then writes all couriers and waiting deliveries to the outbox. All of it is one transaction.

## Consequences

- At every moment there is exactly one dispatcher, even with several instances running.
- Courier operations wait a few dozen milliseconds during the handover.
- After the commit, you can no longer roll back by changing the flag, because the new data is in `dispatch-service`. Rehearse on a copy of real data first.
