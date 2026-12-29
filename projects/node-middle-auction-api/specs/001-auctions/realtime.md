# Realtime channel

This channel is only for watching. All changes, bids too, go through the REST API in `openapi.yaml`.

## Connection

- Socket.IO 4 at `http://localhost:8080`, only the `websocket` transport.
- Send the access token in `auth.token` when connecting. With a missing or wrong token, or one of another application, the server closes the connection.
- When the token expires, the server closes the connection. The client gets a new token and reconnects.
- After every reconnect, the client has to send `watch` again.

## The client sends

| Name | Data | Server answers |
|---|---|---|
| `watch` | `{ "auctionId": 12 }` | `{ "ok": true, "auction": AuctionState }` or `{ "ok": false, "code": "AUCTION_NOT_FOUND" }` |
| `unwatch` | `{ "auctionId": 12 }` | `{ "ok": true }` |

Error codes of `watch`: `VALIDATION_FAILED`, `AUCTION_NOT_FOUND`, and `WATCH_LIMIT_REACHED` when one connection watches more than 20 auctions.

## The server sends

| Name | Data | When |
|---|---|---|
| `auction` | `AuctionState` | The price, end time or status of a watched auction changes |
| `notice` | `Notice` in `openapi.yaml` | There is a new notice for this user, no `watch` needed |

`AuctionState` has `auctionId`, the id of the auction. The other fields have the same names and meanings as in `Auction` in `openapi.yaml`:

```json
{
  "auctionId": 12,
  "version": 37,
  "status": "PUBLISHED",
  "currentPrice": 510000,
  "minimumNextBid": 520000,
  "highestBidderNo": 4,
  "bidCount": 18,
  "endsAt": "2027-01-15T13:02:00.000Z"
}
```

## What the client has to do

- A message can be lost or arrive out of order. Skip a message whose `version` is not higher than the one you have.
- Call `GET /auctions/{id}` every 30 seconds while watching, to make up for lost messages.
- The countdown is only for display. The server decides whether the auction still takes bids.
