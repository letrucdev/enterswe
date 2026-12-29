# The tracking page returns errors

**Impact:** customers cannot see the state. Placing deliveries and making deliveries are not affected.

1. Was a new version just released? `kubectl rollout history deployment/tracking-service`. If so, roll back first and investigate later: `kubectl rollout undo deployment/tracking-service`.
2. Filter the logs by `ERROR`, take one trace id, see where the request dies.
3. A `CannotGetJdbcConnection` error: look at the number of connections in `pg_stat_activity`. All services share one PostgreSQL server, the limit is in `k8s/tracking-service.yaml`.

A broken `dispatch-service` causes no error here. The page only misses the courier's location.
