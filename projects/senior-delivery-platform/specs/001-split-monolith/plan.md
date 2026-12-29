## Technology

| Part | Choice | Why |
|---|---|---|
| Platform | Java 21, Spring Boot 4.2.1, PostgreSQL 17, Flyway | Same as the earlier projects |
| Gateway | Spring Cloud Gateway Server WebMVC | Redirects each group of paths without the client knowing |
| Asynchronous communication | Kafka, outbox and inbox in a shared starter | Already known from the Middle level |
| Synchronous communication | gRPC | A strict contract, deadlines built in |
| Contract test | Pact | Each consumer writes down what it needs, the provider checks it in the build |
| Database access | `JdbcClient`, no JPA | Every state change is one conditional `UPDATE` (D-11) |
| Deployment | Kubernetes | Several services, each replaced without stopping |

## Design decisions

The four large decisions have a full ADR in `docs/adr`.

**D-01. Split part by part, no rewrite (ADR 0001).** What is left of the old application after the split is `order-service`. The two versions share the database while one replaces the other.

**D-02. `order-service` orchestrates the saga (ADR 0002).** It holds the money, so it decides when to refund. `dispatch-service` only takes commands and reports results.

**D-03. Dispatching is handed over in one transaction (ADR 0003).** The change of dispatcher, the list of couriers and the waiting deliveries are written to the outbox together. At no moment do both sides assign the same delivery.

**D-04. The courier's location is fetched over gRPC when needed (ADR 0004).** The location changes every few seconds; sent through Kafka, most of it would never be read. This is the only synchronous call between services, and it is allowed to fail.

**D-05. `DeliveryChanged` carries the whole state and a version number.** A consumer writes only when the version is larger than the one it has. Repeated or late messages do no harm, and loading the first data is just sending this message again for every delivery.

**D-06. The `CANCELLING` state.** When cancelling, `order-service` does not yet know whether the courier has picked up the parcel. A state in between says that truthfully instead of guessing.

**D-07. Addresses are only in `DispatchRequested`.** The tracking side needs no address, so it gets none. The command topic keeps messages for 3 days.

**D-08. Shared code is in the starter and is technical only.** Outbox, inbox, error format, reading roles. No business class is shared.

**D-09. The schema changes in two steps.** The migrations in `db/migration` only expand and work with the old application. The migrations in `db/contract` remove what is left over and are switched on only when nobody reads it any more, with `FLYWAY_LOCATIONS`. By default there is only `db/migration`: forgetting the variable leaves a few extra tables, while the opposite default would let the first new instance drop tables that the old instances are reading. Each file is one short transaction and locks only one table, because a transaction that locks several tables deadlocks with the requests of customers.

**D-10. The token is checked in the gateway and in the service.** The gateway rejects early. A service does not trust that every request came through the gateway.

**D-11. `JdbcClient` instead of JPA, and SQL only in repositories.** JPA fits reading one object, changing a few fields and saving it, as in the earlier levels. Here most operations are "change the state if it is still what I think it is", and several instances run at the same time:

| What is needed | What fits |
|---|---|
| CRUD, forms with many fields, relations between entities | JPA |
| Two people edit one object and the second gets an error | JPA with `@Version` |
| A conditional state change, two sides race, one wins | One `UPDATE ... WHERE status = ...` |
| `ON CONFLICT`, `FOR UPDATE SKIP LOCKED`, `RETURNING` | PostgreSQL SQL through `JdbcClient` |

JPA can still call your own SQL with a native query. But when nearly every statement is a native query, entities and the persistence context are only one more thing to watch. One service may use both, as long as each table has one clear way of being written.

How the code is divided: a repository holds SQL and answers "could it be changed". The service decides what that means, holds the transaction, publishes messages and picks the error code. `monolith` and the `legacy` package do not follow this rule: one is the starting point, the other will be deleted.

## Messages

| Topic | Type | Sender | Consumer |
|---|---|---|---|
| `dispatch-commands` | `DispatchRequested`, `DispatchCancelled`, `CourierHandedOver` | `order-service` | `dispatch-service` |
| `dispatch-events` | `CourierAssigned`, `ParcelPickedUp`, `ParcelDelivered`, `DispatchReleased` | `dispatch-service` | `order-service` |
| `delivery-events` | `DeliveryChanged` | `order-service` | `tracking-service` |

The key is the delivery id. Only `CourierHandedOver` uses the courier id.

## Migration steps

| Step | Work | Rollback |
|---|---|---|
| 0 | Put the gateway in front of the old application | Point clients back at the old application |
| 1 | Replace the old application with `order-service`, which still dispatches itself. The expand migrations run | Run the old application again |
| 2 | Run `tracking-service`, load data, redirect `/tracking` | Redirect back |
| 3 | Run `dispatch-service`, hand over, redirect `/couriers` | None any more. Fix forward |
| 4 | Remove the `migration` profile from `order-service`, so the old part is switched off | Set the profile again. The old tables are still there |
| 5 | A separate deployment: add `db/contract` to `FLYWAY_LOCATIONS`, the contract migrations run | Restore from a backup |

**Condition for redirecting in step 3:** `dispatch-service` has received all couriers. The handover command returns the number of couriers, and `SELECT count(*) FROM courier` in the `dispatch` database must equal that number. If you redirect earlier, a courier in the middle of a delivery can start a shift and get another delivery before their old one arrives. `dispatch-service` returns that new delivery to the queue if the courier has not picked up the parcel. If they have, there is no automatic way out.

**Condition for moving to step 5:** every pod of step 4 runs well and no pod has the `migration` profile any more. From then on keep `FLYWAY_LOCATIONS` as it is, so that Flyway always sees the files it has run.

In step 3, the courier API returns 503 with `Retry-After` from the handover until the gateway is redirected. Customers are not affected.

Between step 2 and step 3, the new tracking page has nowhere to ask for the courier's location yet, so it answers without the location.

## Open questions

- Rolling back after the handover needs the data moved back, not built yet.
- When `dispatch-service` is down for long, deliveries stay in `CANCELLING` for long and the money returns late. There is an alert, no automatic handling yet.
- Old rows in `outbox_message` and `processed_message` are not cleaned up yet.
- The wallet lives with the deliveries. Splitting the wallet is another project, because taking money would then also be a step of the saga.
