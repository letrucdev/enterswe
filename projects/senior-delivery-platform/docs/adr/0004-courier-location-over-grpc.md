# 0004. Fetch the courier's location over gRPC when needed

- Status: accepted
- Date: 2027-01-25

## Context

The tracking page shows the courier's location. The location changes every few seconds, while for most deliveries nobody has the tracking page open.

## Options considered

1. **Send every location through Kafka.** The tracking page depends on nobody, but most messages are never read.
2. **Call `dispatch-service` when someone is looking.** Little data, but one more synchronous call.

## Decision

We call when needed, over gRPC. The call has a deadline of 200 ms, at most 20 calls at the same time and a circuit breaker. The service token is fetched on a background thread, and a request waits at most 100 ms for it. On failure the tracking page answers without the location.

## Consequences

- `tracking-service` must answer correctly without `dispatch-service`. There are tests for both cases: fully down and slow.
- The courier's location is sensitive data, so the call uses the service's own token with the scope `couriers.read`.
- If the number of viewers later grows a hundredfold, look at this decision again.
