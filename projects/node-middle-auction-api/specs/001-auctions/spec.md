## Context

A group of collectors of old things auctions them through comments on social media. Bidders reload the page again and again to see the new price. Two people were once both told that they had won, many people wait to bid in the last second, and in one auction out of five the winner does not pay. The new system is a REST API with a realtime channel, for the web and for mobile apps.

## Goals

- Every auction has one result, even when many people bid at the same moment.
- Everybody who is watching sees a new price at once, without reloading the page.
- Bidding in the last second gives no advantage.
- The winner has a reason to pay, and the losers always get their whole deposit back.
- When something goes wrong, the path that a bid took can be found.

## Out of scope

- Automatic bidding up to a preset amount, and withdrawing a bid.
- A secret reserve price. The starting price is the lowest price the seller accepts.
- Shipping, complaints, seller ratings, service fees.
- Sending money to the seller. The system only records the amount the seller is to receive.
- Pictures of the item, sending email.
- Storing card numbers. The buyer enters the card on the page of the payment gateway.
- A user interface. The source only comes with a minimal HTML page to watch the price change.

## Glossary

| Term | Name in the code | Meaning |
|---|---|---|
| Auction | `Auction` | One item that is sold to the highest bidder. |
| Seller | `seller` | The person who creates the auction. |
| Participant | `participant` | A person whose deposit is held in an auction. |
| Bid | `Bid` | A price that a participant offers. |
| Current price | `currentPrice` | The highest bid. There is none while nobody has bid. |
| Bid step | `bidStep` | The smallest amount to add to the current price. |
| End time | `endsAt` | The time the auction stops taking bids. It can move when the auction is extended. |
| Deposit | `Deposit` | The money to pay before bidding is allowed. |
| Right to buy | `Offer` | The right to buy the item at one price, within a time limit. |
| Runner-up | `runner-up` | The person with the second highest price, counting one highest price per person. |
| Refund | `Refund` | One return of money through the payment gateway. |
| Seller credit | `SellerCredit` | The amount the seller is to receive from an auction. |
| Notice | `Notice` | A message in the app for one person. |
| Payment gateway | `PaymentGateway` | An outside service that collects and refunds money. |

### Auction states

| State | Meaning | Can become |
|---|---|---|
| `DRAFT` | A draft, only the seller sees it | `PUBLISHED`, `CANCELLED` |
| `PUBLISHED` | Published: opening soon or taking bids, depending on the time | `AWAITING_PAYMENT`, `UNSOLD`, `CANCELLED` |
| `AWAITING_PAYMENT` | Closed, waiting for the person with the right to buy to pay | `SOLD`, `UNSOLD`, `CANCELLED` |
| `SOLD` | Paid in full | |
| `UNSOLD` | Nobody bid, or nobody paid | |
| `CANCELLED` | Cancelled by the seller or an administrator | |

### Deposit states

| State | Meaning |
|---|---|
| `PENDING` | Waiting for payment |
| `EXPIRED` | The auction ended or was cancelled before the deposit was paid |
| `HELD` | Paid and held |
| `APPLIED` | Counted toward the purchase |
| `FORFEITED` | Lost to the seller |
| `REFUND_DUE` | Being refunded |
| `REFUNDED` | Refunded |

## Business rules

All amounts are whole numbers in VND. All times come from the clock of the system, at the moment the bid gets its turn, not at the moment the user pressed the button.

### Auction

| Code | Rule | Error code when broken |
|---|---|---|
| BR-01 | The starting price is a multiple of 10,000 VND, from 10,000 VND to 10 billion VND. The bid step is a multiple of 1,000 VND, from 1,000 VND up to the starting price. | `VALIDATION_FAILED` |
| BR-02 | An auction lasts from 5 minutes to 7 days. When it is published, the start must be in the future. | `AUCTION_TIME_INVALID` |
| BR-03 | Only the seller sees a draft. For everybody else, administrators too, it does not exist. | `AUCTION_NOT_FOUND` |
| BR-04 | Only the seller can edit and publish their auction, and only while it is a draft. | `AUCTION_NOT_FOUND`, `AUCTION_NOT_DRAFT` |
| BR-05 | A seller can cancel their auction before it starts. An administrator can cancel any `PUBLISHED` or `AWAITING_PAYMENT` auction and must give a reason. | `CANCEL_NOT_ALLOWED` |

### Deposit

| Code | Rule | Error code when broken |
|---|---|---|
| BR-06 | The deposit is 10% of the starting price. A person has at most one deposit per auction. | `DEPOSIT_ALREADY_PAID` |
| BR-07 | A deposit can be paid from the publication of the auction until its end time. The seller pays no deposit for their own auction. | `AUCTION_NOT_OPEN`, `OWN_AUCTION` |
| BR-08 | A deposit is held until the auction has a result. It cannot be withdrawn early. | |

### Bidding

| Code | Rule | Error code when broken |
|---|---|---|
| BR-09 | Bids are only taken from the start until just before the end time. A bid that is handled at the end time or later is refused. | `AUCTION_NOT_OPEN` |
| BR-10 | The seller does not bid in their own auction. | `OWN_AUCTION` |
| BR-11 | A bid needs a `HELD` deposit. | `DEPOSIT_REQUIRED` |
| BR-12 | The first bid is at least the starting price. Each later bid is at least the current price plus one bid step. A bid is a multiple of 1,000 VND, at most 100 billion VND. | `BID_TOO_LOW`, `VALIDATION_FAILED` |
| BR-13 | The highest bidder does not bid again against themselves. | `ALREADY_HIGHEST` |
| BR-14 | Sending the same `Idempotency-Key` again returns the earlier bid. The same key for another auction or another amount is refused. | `IDEMPOTENCY_KEY_REUSED` |
| BR-15 | A valid bid in the last 2 minutes moves the end time to exactly 2 minutes after that bid. The end time is never more than 30 minutes after the original one. | |
| BR-16 | Each person sends at most 10 bids in 10 seconds, refused bids included. | HTTP 429, `TOO_MANY_REQUESTS` |
| BR-17 | Others only see the number of the bidder in the auction, never a name, an email or an account id. | |

### Closing and payment

| Code | Rule | Error code when broken |
|---|---|---|
| BR-18 | Each auction is closed exactly once, not before its end time. With bids, the highest bidder gets the right to buy at their price. Without bids, the auction becomes `UNSOLD`. | |
| BR-19 | When an auction closes, every `HELD` deposit is refunded in full, except those of the winner and the runner-up. The runner-up gets the deposit back as soon as the winner pays. | |
| BR-20 | The right to buy lasts 24 hours. The amount to pay is the purchase price minus the deposit. | `OFFER_CLOSED` |
| BR-21 | A winner who has not paid in time loses the deposit to the seller, and the runner-up is invited once, at their own highest price. | |
| BR-22 | A runner-up who declines or lets the time pass gets the whole deposit back, and the auction becomes `UNSOLD`. Only the runner-up can decline the right to buy. | `OFFER_NOT_DECLINABLE` |
| BR-23 | On full payment the right to buy becomes `PAID`, the deposit `APPLIED` and the auction `SOLD`. The seller is credited the purchase price. A forfeited deposit is credited to the seller too. | |
| BR-24 | When an auction is cancelled, the open right to buy is closed and every `HELD` deposit is refunded in full. A deposit that was forfeited before is not. | |

### Payment gateway

| Code | Rule | Error code when broken |
|---|---|---|
| BR-25 | A notification from the payment gateway must carry a correct signature. A notification that arrives several times takes effect once. | HTTP 401 |
| BR-26 | The amount in the notification must match the amount due. | `PAYMENT_MISMATCH` |
| BR-27 | A payment link expires at the deadline of that payment. The system waits 5 more minutes for a late notification before it treats the right to buy as expired. | |
| BR-28 | Money that arrives when the deposit or the right to buy is already closed is refunded, exactly once. | |
| BR-29 | When a refund fails, the system tries at most 5 times, waiting longer each time. If it still fails, the refund becomes `FAILED` and an administrator can run it again. Running it again never refunds twice. | `REFUND_NOT_FAILED` |

### Visibility

| Code | Rule | Error code when broken |
|---|---|---|
| BR-30 | Each person only sees their own deposits, rights to buy, refunds, seller credits and notices. Those of others are answered as if they did not exist. | `OFFER_NOT_FOUND`, `DEPOSIT_NOT_FOUND` |
| BR-31 | Only administrators see failed refunds and run them again. | HTTP 403 |
| BR-32 | Each event makes exactly one notice for each person concerned. | |

### Notices

| Type | Who gets it | When |
|---|---|---|
| `OUTBID` | The person who just lost the highest bid | Somebody bids more |
| `AUCTION_WON` | The winner | The auction closes |
| `PURCHASE_INVITED` | The runner-up | They are invited to buy |
| `PURCHASE_EXPIRED` | The person with the right to buy | They did not pay in time |
| `AUCTION_SOLD` | The seller, the buyer | The purchase has been paid |
| `AUCTION_UNSOLD` | The seller | The auction ends without a sale |
| `AUCTION_CANCELLED` | The seller and everybody with a `HELD` deposit | An administrator cancels the auction. When the seller cancels, only those with a deposit get it. |
| `DEPOSIT_REFUNDED` | The person who paid the deposit | The deposit has been refunded |

### Order of checks

- **Bidding:** BR-16, valid data, BR-14, the auction exists (BR-03), BR-10, BR-09, BR-11, BR-13, BR-12.
- **Paying a deposit:** the auction exists (BR-03), the seller (BR-07), the time (BR-07), BR-06.
- **Paying the purchase:** the right to buy is visible (BR-30), BR-20.
- **Declining the right to buy:** the right to buy is visible (BR-30), BR-20, BR-22.

## Use cases

### UC-01 Create and publish an auction

- **Actor:** Seller, which is anybody who is logged in
- **Main flow:** Enter the name, description, starting price, bid step, start time and end time. Review, edit if needed, then publish.
- **Error flow:** If the start has passed at publication, the answer is `AUCTION_TIME_INVALID`. The seller changes the time and publishes again.

### UC-02 Find and view auctions

- **Actor:** Everybody, no login needed
- **Main flow:** Search by name, with or without accents, filtered by upcoming, taking bids or ended. Open an auction to see the current price, the end time and the bid history.

### UC-03 Pay a deposit

- **Actor:** A logged-in person, the payment gateway
- **Main flow:** The user gets a link to pay the deposit. The payment gateway reports the result. The deposit becomes `HELD` and the person gets a number in the auction.
- **Alternative flows:** Asking for the link again before paying gives the same deposit.
- **Error flow:** If the payment gateway does not answer, the result is `PAYMENT_UNAVAILABLE`. Money that arrives after the auction has ended is refunded under BR-28.

### UC-04 Watch live

- **Actor:** A logged-in person
- **Main flow:** Open a connection and choose the auction to watch. The system sends the current state, then sends it each time the price, the end time or the status changes.
- **Alternative flows:** After a lost connection, reconnect and get the newest state. A late message does not move the price on the screen backwards.
- **Error flow:** When the login expires, the connection is closed. The user gets a new token and reconnects.

### UC-05 Bid

- **Actor:** Participant
- **Main flow:** Enter an amount. The system accepts the bid, tells everybody who is watching the new price and sends a notice to the person who was just outbid.
- **Alternative flows:** A bid in the last 2 minutes extends the auction under BR-15.
- **Error flow:** If somebody just bid higher, the answer is `BID_TOO_LOW`, with the lowest amount that is accepted now.

### UC-06 Close an auction

- **Actor:** The system
- **Main flow:** At the end time the auction closes. The winner gets the right to buy and a notice. The deposits of the others are handled under BR-19.

### UC-07 Pay for the purchase

- **Actor:** The person with the right to buy, the payment gateway
- **Main flow:** Get the link and pay the rest within 24 hours. The auction becomes `SOLD`.
- **Error flow:** After the deadline, BR-21 applies to the winner and BR-22 to the runner-up.

### UC-08 Answer an invitation to buy

- **Actor:** Runner-up
- **Main flow:** Get a notice of the right to buy at their own price. Pay as in UC-07, or decline and get the deposit back.

### UC-09 Cancel an auction

- **Actor:** Seller, administrator
- **Main flow:** The auction becomes `CANCELLED`. Everybody with a deposit gets a notice and a refund under BR-24.

### UC-10 Refund

- **Actor:** The system, administrator
- **Main flow:** The system sends the refund to the payment gateway and records the result.
- **Error flow:** On failure, try again under BR-29. An administrator sees the `FAILED` refunds and runs them again one by one.

### UC-11 See what concerns me

- **Actor:** A logged-in person
- **Main flow:** See the auctions on sale, deposits, rights to buy, refunds, seller credits and notices, newest first.

## Acceptance criteria

**Bidding**

- **AC-01:** Given an auction with a current price of 500,000 VND and a bid step of 10,000 VND, when 50 participants, none of whom holds the highest bid, bid 510,000 VND at once, then exactly one gets 201 and the others get 409 `BID_TOO_LOW`.
- **AC-02:** Given two servers that together receive 200 bids with different amounts, then each accepted bid is at least one bid step higher than the bid accepted just before it.
- **AC-03:** Given a person without a deposit, when they bid, then they get 409 `DEPOSIT_REQUIRED` and the price does not change.
- **AC-04:** When the same `Idempotency-Key` and the same amount are sent twice, then the same bid comes back and the history has one row.
- **AC-05:** Given the seller, when they bid in their own auction, then they get 409 `OWN_AUCTION`.
- **AC-06:** When a person sends 11 bids in 10 seconds, then the 11th gets 429.
- **AC-07:** When the bid history is viewed, then it shows nobody's name, email or account id.

**Extension and closing**

- **AC-08:** Given an auction with 30 seconds left, when a valid bid arrives, then the end time is exactly 2 minutes after that bid. A refused bid does not move the time.
- **AC-09:** Given an auction whose end time has moved by 29 minutes, when a bid arrives with 30 seconds left, then the end time is exactly 30 minutes after the original one.
- **AC-10:** Given an auction with less than 10 milliseconds left, when a bid and the closing run at the same time, then either the bid is accepted and the auction is extended, or the bid is refused and the auction closes. An accepted bid is never left out.
- **AC-11:** When two servers close the same auction, then there is only one right to buy and each deposit is refunded exactly once.
- **AC-12:** Given that Redis loses all its data before the end time, when Redis runs again, then the auction still closes, at the latest 1 minute after the end time or after Redis is back.

**Money**

- **AC-13:** Given an auction with a starting price of 1,000,000 VND and 4 participants who have all bid, when it closes at 3,000,000 VND, then the winner must pay 2,900,000 VND, the two lowest bidders are refunded 100,000 VND each, and the deposit of the runner-up is still held.
- **AC-14:** When the winner of AC-13 pays, then the auction becomes `SOLD`, the runner-up is refunded 100,000 VND and the seller is credited 3,000,000 VND.
- **AC-15:** When the winner of AC-13 lets the time pass, then their deposit becomes `FORFEITED`, the seller is credited 100,000 VND, and the runner-up has a right to buy for 24 hours at their own highest price.
- **AC-16:** Given that the runner-up declines, then the deposit is refunded in full, the auction becomes `UNSOLD` and nobody else is invited.
- **AC-17:** When the payment gateway sends a successful notification twice, then the seller is credited only once.
- **AC-18:** Given an expired right to buy, when the money arrives, then the payment gateway gets exactly one refund for that amount and the deposit stays `FORFEITED`.
- **AC-19:** Given an auction with 20 deposits, when an administrator cancels it, then all 20 are refunded and each person gets exactly one `AUCTION_CANCELLED` notice.
- **AC-20:** When the payment gateway refuses a refund 5 times, then the refund becomes `FAILED`. When an administrator runs it again and the payment gateway works, then it becomes `SUCCEEDED` and the money is refunded only once.
- **AC-21:** When the signature of a notification is wrong, then the answer is 401 and nothing changes.

**Realtime and failures**

- **AC-22:** Given that A watches on server 1 and B watches on server 2, when C bids on server 2, then both A and B get the new price.
- **AC-23:** When a connection is made without a token, with a wrong token or with a token of another application, then it is closed and gets no price.
- **AC-24:** Given an open connection, when the token expires, then the connection is closed.
- **AC-25:** Given a user who loses the connection while 3 bids arrive, when they reconnect and watch, then they get the correct current price at once.
- **AC-26:** When Redis stops, then auctions can still be viewed and bids still placed, and the server process does not stop.
- **AC-27:** When Kafka stops, then bids can still be placed. When Kafka runs again, then the missing notices are all created, without duplicates.
- **AC-28:** When the payment gateway keeps failing, then the system stops calling it for a while and answers 503 `PAYMENT_UNAVAILABLE` at once.

**Visibility and search**

- **AC-29:** Given buyer B, when B opens the right to buy of buyer A, then B gets 404.
- **AC-30:** Given a person without the `ADMIN` role, when they cancel an auction through the admin API, then they get 403.
- **AC-31:** When somebody searches `cafe creme`, then the auction `Café crème cup` is found.

## Non-functional requirements

- With 200 read requests and 50 bids per second on one machine: 95% of read requests take under 100 ms, 95% of bids under 300 ms, and there are no 5xx errors.
- With 1,000 people watching one auction: 95% get the new price within 500 ms after the bid is accepted.
- Normally an auction closes within 1 second after its end time.
- One request, its background work and every message it produces share one trace id in the logs.
- The logs contain no token, signature, email or payment link.
- Several instances can run at once, without keeping a user on one server.
- All times are returned in UTC, in ISO 8601 format.
- Business errors are returned as Problem Details (RFC 9457).
