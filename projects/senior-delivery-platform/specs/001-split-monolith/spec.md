## Context

A delivery company inside one city runs everything in one application: placing deliveries, wallets, finding couriers, tracking deliveries. Three teams change the same code and all read and write one `delivery` table. Last month, a query of the tracking page choked the database, and customers could not place deliveries for 40 minutes.

The application is used by customers all day. There is no time slot in which it may stop.

## Goals

- Split finding couriers and tracking deliveries into services of their own, each with its own database.
- Customers see no error at all during the whole split.
- Every paid delivery ends either delivered or refunded.
- When one service is broken or slow, the work that does not need it keeps running.

## Out of scope

- Topping up through a bank. Operations staff top up the wallet.
- Fees by distance. Each zone has one fee.
- Maps, route optimization, one courier with several deliveries.
- Splitting the wallet from placing deliveries.

## Glossary

| Term | Name in the code | Meaning |
|---|---|---|
| Delivery | `Delivery` | One parcel that travels from the pickup place to the drop-off place. |
| Tracking code | `code` | A random string; whoever has it can see the state. |
| Wallet | `Wallet` | Money the customer has paid in advance. |
| Zone | `zone` | A courier only takes deliveries in the zone where they are on shift. |
| Courier | `Courier` | The person who delivers, one delivery at a time. |
| Job | `Job` | A delivery as the dispatching side sees it. |
| Handover | `Handover` | Moving the authority to dispatch from the old application to the new service. |

## Business rules

| Code | Rule | Error code when broken |
|---|---|---|
| BR-01 | Placing a delivery takes the fee from the wallet at once. The wallet is never below zero. | `INSUFFICIENT_BALANCE` |
| BR-02 | Sending the same `Idempotency-Key` again returns the old delivery and takes no money again. | |
| BR-03 | Only zones in the fee table are served. | `ZONE_NOT_SERVED` |
| BR-04 | The delivery that has waited longest is given to a free courier on shift in the same zone. | |
| BR-05 | A courier holds at most one delivery. | |
| BR-06 | After 5 minutes without a courier, the delivery is cancelled and refunded. | |
| BR-07 | The customer can cancel until the courier picks up the parcel. | `DELIVERY_CLOSED` |
| BR-08 | Every cancelled delivery is refunded exactly once, with the full amount that was taken. | |
| BR-09 | A courier must pick up the parcel before delivering it. | `NO_SUCH_JOB` |
| BR-10 | A courier who holds a delivery cannot end the shift yet. | `JOB_IN_PROGRESS` |
| BR-11 | A customer sees only their own deliveries. | `DELIVERY_NOT_FOUND` |
| BR-12 | The tracking page needs no login and shows no address, customer name or amount. | `TRACKING_NOT_FOUND` |
| BR-13 | The courier's location is shown only while the delivery is under way. | |

## Use cases

### UC-01 Place a delivery

- **Actor:** Customer
- **Main flow:** Enters the zone, the pickup place and the drop-off place. The system takes the fee from the wallet and returns the tracking code at once, without waiting for a courier.

### UC-02 Cancel a delivery

- **Actor:** Customer
- **Main flow:** The delivery moves to `CANCELLING`. The dispatching side releases the courier, the delivery becomes `CANCELLED` and the money returns to the wallet.
- **Alternative flow:** The courier picked up the parcel a moment before. The delivery goes on and becomes `PICKED_UP`.

### UC-03 Work a shift and deliver

- **Actor:** Courier
- **Main flow:** Starts a shift in a zone, sends the location, gets a delivery, picks up the parcel, delivers it.

### UC-04 Track a delivery

- **Actor:** Anyone who has the code
- **Main flow:** Sees the state, the times, the courier's location.
- **Alternative flow:** When the location cannot be fetched, the rest is still returned and says clearly that the location is not available.

### UC-05 No courier is found

- **Actor:** The system
- **Main flow:** After 5 minutes, the system cancels the delivery and refunds it.

### UC-06 Hand over dispatching

- **Actor:** Operations staff
- **Main flow:** Orders the handover. From that moment the new service finds couriers. A courier in the middle of a delivery goes on with it.

## Acceptance criteria

- **AC-01:** Given a wallet of 100,000, when 10 deliveries of 20,000 are sent in parallel, then exactly 5 deliveries are created and the wallet is 0.
- **AC-02:** Given a delivery without a courier after 5 minutes, then the delivery becomes `CANCELLED` and the wallet gets the exact amount back, exactly once.
- **AC-03:** Given 2 couriers and 5 deliveries in the same zone, when two dispatch instances run at the same time, then each courier has exactly one delivery.
- **AC-04:** When the customer cancels while the courier picks up the parcel, then only one of two results happens: the delivery goes on and is not refunded, or the delivery is cancelled and refunded.
- **AC-05:** When a message arrives twice or arrives late, then the final state is still right.
- **AC-06:** When dispatch-service is down, deliveries can still be placed and tracked. When it runs again, the deliveries are given to couriers.
- **AC-07:** When dispatch-service takes 2 seconds to answer, the tracking page still answers in under 500 ms, without the location.
- **AC-08:** During all the steps from the old application to three services, while customers keep placing and tracking deliveries, no request of a customer fails and no delivery is lost.
- **AC-09:** After the move is done, the money in the wallets plus the fees of the deliveries that were not cancelled equals the money paid in.
- **AC-10:** When a service changes a message in a way that breaks a consumer, the build of the provider fails.
- **AC-11:** A user's token cannot call the internal API between services.
- **AC-12:** When one instance of a service under load is stopped, the requests it is working on still get an answer.

## Service level objectives (SLO)

Over 28 days, measured at each service.

| Action | Success | Fast |
|---|---|---|
| Place a delivery | 99.9% without 5xx errors | 99% under 500 ms |
| Track a delivery | 99.9% without 5xx errors | 99% under 300 ms |
| A new state reaches the tracking page | | 99% within 5 seconds |

## Non-functional requirements

- Each service can run as several instances and keeps no state in memory.
- Every schema change works with the previous version of the application running at the same time.
- Every request and every message it causes share one trace id.
- Logs contain no token, address or tracking code.
