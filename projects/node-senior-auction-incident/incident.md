# The release on Friday

## What happened

Version 1.4 went to production on Friday at 15:00. It has three new features:

- `GET /api/v1/auctions/popular`: the ten auctions with the most views in the last hour.
- `GET /api/v1/auctions/{id}/leaderboard`: one line for each bidder, with the number of bids and the highest bid.
- `GET /api/v1/my-auctions/{id}/bids.csv`: the seller downloads all bids of an auction.

All tests passed. At 17:40 the team went back to version 1.3, and the application was stable again. These messages came in before that:

| Time | From | Message |
|---|---|---|
| 15:50 | Monitoring | Server 2 restarted: `JavaScript heap out of memory`. Its memory had been climbing since 15:00. |
| 16:20 | Monitoring | Server 1 restarted, same message. It happens faster when more people are looking at auctions. |
| 16:35 | A bidder | "Every few minutes the price stands still, and then five bids arrive at once." |
| 16:36 | Monitoring | At the same moments, **all** requests to that server are slow, also those that do almost nothing. |
| 17:10 | A seller | "I downloaded the bids of my biggest auction. The download stopped. I tried two more times, and it stopped each time." |
| 17:12 | Monitoring | Servers 1, 2 and 3 restarted within two minutes. Their memory was normal until a few seconds before. |

Each server may use 256 MB for its heap. The biggest auction has 400,000 bids from 1,000 bidders.

## What the fix must do

The sellers want the three features back on Monday. The addresses and the answers stay the same.

| Code | Requirement |
|---|---|
| R1 | The memory for popular auctions does not grow with the number of views. "The last hour" may be exact to the minute. |
| R2 | While a leaderboard of 400,000 bids is made, no other request waits longer than 100 ms because of it. |
| R3 | A download of 400,000 bids needs less than 100 MB of extra memory, also when the client takes nothing. |
| R4 | Only the seller can download the bids: without a token the answer is 401, for another person it is 404. |

## What you deliver

1. The evidence for each fault: which object or function, and a number.
2. The fix, with the acceptance test passing.
3. The same measurement again, after the fix.
4. A postmortem in `docs/postmortem.md`.
