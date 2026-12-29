# A service disappeared

**Impact:** depends on the service. `gateway`: customers cannot get in. `order-service`: customers cannot place deliveries. `tracking-service`: the state cannot be seen. `dispatch-service`: couriers get no deliveries, money of cancelled deliveries returns late.

1. `kubectl get pods -l app=<service>`. If no pod is `Running`, look at `kubectl describe pod` and `kubectl logs --previous`.
2. The pod stops right at startup: usually a secret, the configuration or a migration. If a new version was just released, roll back: `kubectl rollout undo deployment/<service>`. For `order-service`, do not roll back to a version before step 4 if the migrations in `db/contract` have run.
3. The pod runs and customers can still use it: Prometheus cannot read the metrics. Look at the targets page of Prometheus. The other alerts of this service are then silent too, so fix it at once.
