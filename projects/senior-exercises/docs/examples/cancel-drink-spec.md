# Cancel a drink

A customer may cancel a drink while the cafe has not started making it.

- BR-01: Only a drink in status `WAITING` can be cancelled.
- BR-02: A drink that was paid is refunded with exactly the amount that was paid.
- BR-03: Sending the cancel command twice refunds only once.

Acceptance:

- A drink is `MAKING` and the customer cancels it: the answer is 409, the drink stays `MAKING`. (BR-01)
- Cancel a paid drink of 45,000 VND and send the command twice: 45,000 VND is refunded once. (BR-02, BR-03)
