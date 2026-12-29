# Customers cannot place deliveries

**Impact:** the company gets no new deliveries. Deliveries under way are not affected.

1. Was a new version just released? `kubectl rollout history deployment/order-service`. If so, roll back first and investigate later: `kubectl rollout undo deployment/order-service`. Do not roll back to a version before step 4 if the migrations in `db/contract` have run.
2. Filter the logs by `ERROR`, take one trace id, see where the request dies.
3. A `CannotGetJdbcConnection` error: look at the number of connections and long running statements in `pg_stat_activity`.
4. Errors in one pod only: delete that pod and keep its logs.

Placing a delivery needs neither Kafka nor `dispatch-service`. Do not look for the cause there.
