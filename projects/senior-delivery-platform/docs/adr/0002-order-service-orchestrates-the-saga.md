# 0002. order-service orchestrates the saga

- Status: accepted
- Date: 2027-01-11

## Context

Placing a delivery takes money in one database, finding a courier happens in another. There is no shared transaction. When there is no courier, the money must be refunded. When the customer cancels, the courier may just have picked up the parcel.

## Options considered

1. **Choreography.** Each service listens to the events of the others and decides the next step itself. Few dependencies, but the rule "refund after 5 minutes" is not in one place.
2. **Orchestration.** One service keeps the state of the whole process, sends commands and listens for results.
3. **Use a workflow engine.** Fits when there are dozens of long processes. Here there is one process with three steps.

## Decision

We choose orchestration and put it in `order-service`, because that service holds the money. The state of the saga is the state of the delivery.

## Consequences

- Reading one class is enough to understand the whole process.
- `dispatch-service` never gives up on its own: it looks for a courier until it is told to stop. The 5 minute limit is in one place only.
- When `dispatch-service` is down, overdue deliveries wait in `CANCELLING` until it answers. We prefer a late refund to refunding a delivery that is under way.
