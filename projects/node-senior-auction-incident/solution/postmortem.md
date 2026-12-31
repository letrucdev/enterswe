# Postmortem: release 1.4 of the auction API

## Summary

Version 1.4 had three faults that only appear with a lot of data or many visitors. Servers ran out of memory or stopped answering between 15:00 and 17:40 on Friday. Going back to version 1.3 ended the problem.

## Impact

- Three servers restarted, five restarts in total. Everybody who was watching an auction on such a server lost the live prices until the browser connected again.
- During each leaderboard of a large auction, every request to that server waited. In our repetition with 100,000 bids, that was 619 ms.
- One seller could not download the bids.

## Timeline

| Time | What happened |
|---|---|
| 15:00 | Version 1.4 is in production |
| 15:50 | Server 2 runs out of memory and restarts |
| 16:20 | Server 1 runs out of memory and restarts |
| 16:35 | A bidder reports that prices stand still |
| 17:10 | A seller downloads 400,000 bids, three times |
| 17:12 | Servers 1, 2 and 3 have restarted within two minutes |
| 17:40 | The team goes back to version 1.3, and the servers are stable |

## Causes

**Popular auctions kept every view.** `PopularAuctions.views` was an array that only grew. `top()` ignored views older than an hour, but nothing removed them. Each view also held the `User-Agent` text of the browser. In the heap snapshot just before the crash, strings used 219 MB of the 256 MB, and that array retained 206 MB.

**The leaderboard blocked the event loop.** The code loaded all bids, then walked through all of them once for each bidder: 1,000 x 100,000 steps. In the CPU profile, the two functions around `bids.filter` had the largest self time of our code. With 400,000 bids, the event loop was blocked for 2.6 seconds.

**The download built the whole file in memory.** The code loaded all bids as objects and joined them into one text. The snapshot before the crash had 800,000 `Date` objects, two for each bid. One download needed 411 MB.

**Why did nobody notice?** The tests had a handful of bids and one view. The load test did not know the new addresses. The review asked "is the answer correct?", and it was. It did not ask "how does this grow?".

## What went well, what went badly

- Well: going back to version 1.3 took five minutes and needed no change to the database.
- Badly: the first server restarted at 15:50, and the decision to go back came almost two hours later. Each restart was treated as a single event.
- Luck: the largest auction of the week had ended the day before.

## Measurements

| | Release 1.4 | Fix |
|---|---|---|
| 60,000 views, heap of 256 MB | Crash | Keeps running |
| Longest wait during a leaderboard, 100,000 bids | 619 ms | 14 ms |
| Blocked event loop, 400,000 bids | 2,621 ms | 16 ms |
| Extra memory for one download that nobody reads | 411 MB | 8 MB |

## Action items

| Action | Owner | Due |
|---|---|---|
| Add the acceptance test with 400,000 bids to the CI | Backend team | Monday |
| Add the three new addresses to the load test | Backend team | Wednesday |
| Alert when the heap after garbage collection grows for 30 minutes | Operations | Friday |
| Alert when the event loop is blocked for more than 200 ms | Operations | Friday |
| Two restarts of a server within one hour after a release mean: go back first, search later | Whole team | Monday |
| Add "how does this grow with the data?" to the review template | Backend team | Monday |
