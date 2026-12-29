## Context

An event organizer sells tickets through an old website. At the last sale opening, thousands of people arrived in the same minute. The website froze, 40 people paid for tickets that were gone, and many people were charged twice. The new system is a REST API for the web and mobile apps.

## Goals

- Never sell more tickets than there are.
- Every successful payment leads to tickets, or to a refund.
- The event page can still be read while tickets are on sale.
- After an incident, it is possible to find where an order has been.

## Out of scope

- Choosing seats by number, discount codes, reselling tickets.
- A virtual waiting room and bot protection. Both usually sit in a CDN or a gateway.
- Storing card numbers. The buyer types the card on the page of the payment gateway.
- A user interface.

## Glossary

| Term | Name in the code | Meaning |
|---|---|---|
| Event | `Event` | One show at one place and time. |
| Ticket type | `TicketType` | A class of ticket of an event, with a price and a quantity. |
| Ticket inventory | `Inventory` | The number of tickets of a type that can still be ordered. |
| Order | `TicketOrder` | One person buying some tickets of one type. |
| Hold | status `PENDING` | Tickets taken from the inventory, waiting for payment. |
| Payment gateway | `PaymentGateway` | An outside service that collects and refunds money. |
| Notification | `PaymentNotification` | A call from the payment gateway that reports the result. |
| Ticket | `Ticket` | The entry code of one person. |

## Business rules

| Code | Rule | Error code when broken |
|---|---|---|
| BR-01 | An event takes place in the future, and sales open before it starts. | `EVENT_TIME_INVALID` |
| BR-02 | Only the creator can see and edit an event that is not published. After publishing, only the name and the venue can be edited. | `EVENT_NOT_FOUND`, `EVENT_PUBLISHED` |
| BR-03 | Each event has 1 to 10 ticket types, each type 1 to 100,000 tickets, with a price of at least 1,000 VND. | `VALIDATION_FAILED` |
| BR-04 | Orders are only possible from the sales opening until the event starts. | `SALES_CLOSED` |
| BR-05 | Tickets held and sold together never exceed the quantity. | `SOLD_OUT` |
| BR-06 | Each person holds or buys at most 4 tickets for one event. | `TICKET_LIMIT_REACHED` |
| BR-07 | An unpaid order expires after 10 minutes, and its tickets go back to the inventory. | |
| BR-08 | Sending the same `Idempotency-Key` again returns the old order. The same key with different content is refused. | `IDEMPOTENCY_KEY_REUSED` |
| BR-09 | Only a `PENDING` order can be paid or cancelled. | `ORDER_CLOSED` |
| BR-10 | A notification from the payment gateway needs a correct signature. A notification sent several times takes effect only once. | HTTP 401 |
| BR-11 | Money that arrives after the order expired or was cancelled is refunded, exactly once. | |
| BR-12 | Each paid order has exactly the number of tickets bought, each with its own code. | |
| BR-13 | A buyer sees only their own orders and tickets. An order of another person is answered as if it did not exist. | `ORDER_NOT_FOUND` |
| BR-14 | The amount in a notification must match the order. | `PAYMENT_MISMATCH` |

When tickets are ordered, the system checks in this order: BR-08, the ticket type exists, BR-04, BR-06, BR-05.

## Use cases

### UC-01 Create and publish an event

- **Actor:** Organizer
- **Main flow:** Enter the name, venue, start time, sales opening time and ticket types. Check them, then publish.
- **Alternative flow:** After publishing, edit the name or the venue. Visitors see the change at once.

### UC-02 Find and view events

- **Actor:** Everyone, no login needed
- **Main flow:** Search by name or venue, with or without accents. Open an event to see its ticket types and the tickets left.

### UC-03 Order tickets

- **Actor:** Buyer
- **Main flow:** Choose a ticket type and a quantity. The system holds the tickets and answers at once, with the expiry time.
- **Error flow:** When nothing is left, the answer is `SOLD_OUT`. Tickets can come back when another order expires.

### UC-04 Pay

- **Actor:** Buyer, payment gateway
- **Main flow:** The buyer gets a link to the payment page. The payment gateway reports the result. The order becomes `PAID` and the tickets are issued.
- **Error flow:** When the payment gateway does not answer, the answer is `PAYMENT_UNAVAILABLE`, and the order is still held.

### UC-05 Cancel an order

- **Actor:** Buyer
- **Result:** A `PENDING` order becomes `CANCELLED`, and its tickets go back to the inventory.

### UC-06 An order expires

- **Actor:** System
- **Main flow:** A `PENDING` order past its time becomes `EXPIRED`, and its tickets go back to the inventory.

### UC-07 Refund

- **Actor:** System
- **Main flow:** When money arrives for a closed order, the order becomes `REFUND_DUE`. When the payment gateway has refunded it, it becomes `REFUNDED`.

### UC-08 View orders and tickets

- **Actor:** Buyer
- **Main flow:** List their own orders, newest first. Open a paid order to get the ticket codes.

## Acceptance criteria

- **AC-01:** Given a ticket type with 50 tickets, when 200 people order 1 ticket each at the same time, then exactly 50 people get 201, the others get 409 `SOLD_OUT`, and the inventory is 0.
- **AC-02:** Given a buyer without tickets, when they send two orders of 3 tickets in parallel, then only one order succeeds.
- **AC-03:** When the same `Idempotency-Key` is sent twice, then the same order comes back and the inventory goes down only once.
- **AC-04:** Given an unpaid order after 10 minutes, when the background job runs on two servers at the same time, then the order becomes `EXPIRED` and the inventory goes up exactly once.
- **AC-05:** When the payment gateway sends a success notification twice, then the order becomes `PAID` and as many tickets are issued as were bought.
- **AC-06:** When the signature is wrong, then the answer is 401 and the order does not change.
- **AC-07:** Given an expired order, when the money arrives, then the order becomes `REFUNDED` and the payment gateway gets exactly one refund request.
- **AC-08:** Given an event whose venue has just changed, when it is viewed again, then the new venue is shown.
- **AC-09:** When Redis stops, then the event page still answers.
- **AC-10:** When Kafka stops, then tickets can still be ordered and payment notifications are still received. When Kafka runs again, the tickets are issued.
- **AC-11:** When the payment gateway keeps failing, then the system stops calling it for a while and answers 503 at once.
- **AC-12:** Given buyer B, when they view an order of buyer A, then they get 404.
- **AC-13:** When someone searches `ha noi`, then an event in `Hà Nội` is found.

## Non-functional requirements

- With 200 read requests and 50 order requests per second on one machine: 95% of reads under 100 ms, 95% of orders under 300 ms, no 5xx errors.
- A request and every message it causes share one trace id in the logs.
- Logs never contain a token, a signature or a payment link.
- Several instances can run at the same time.
- Business errors are returned as Problem Details (RFC 9457).
