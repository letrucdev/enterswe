# Postmortem: no orders could be placed for 38 minutes

Date 2026-11-20. Severity: high. State: resolved.

**Summary.** From 11:42 to 12:20, 61% of order requests got a 500 error. About 1,900 requests were affected. The counter switched to writing on paper from 11:55.

**Error budget.** The SLO is 99.5% over 28 days, about 430,000 requests, so 2,150 may fail. This incident used 88% of that.

## Timeline

| Time | What happened |
|---|---|
| 11:40 | Version 3.8 is deployed |
| 11:42 | First 500 error |
| 11:50 | Alert `OrdersFailFast` pages the person on call |
| 11:58 | The person on call sees `CannotGetJdbcConnection`, suspects the database and contacts the database team |
| 12:12 | They notice that the errors started right after the deploy |
| 12:18 | Rollback to 3.7 |
| 12:20 | No more errors |

## Why it happened

Version 3.8 calls the drink suggestion service inside a transaction. That service answered slowly, so each transaction held a connection for 2 seconds instead of 10 milliseconds. The connection pool ran out.

- The tests did not see it, because in the tests the suggestion service answers at once.
- The review did not see it, because the `@Transactional` annotation is on the parent class.
- It took 20 minutes to decide on the rollback, because the runbook did not ask "was something just deployed" in its first step.

## What went well

The alert paged the right person within 8 minutes. The rollback took 2 minutes.

## Action items

| Action | Type | Owner | Due |
|---|---|---|---|
| Move the call out of the transaction | Fix | Sales team | 2026-11-21 |
| Automatic check: no HTTP call inside a transaction | Prevent | Sales team | 2026-12-04 |
| Load test with a suggestion service that takes 2 seconds to answer | Detect | Sales team | 2026-12-04 |
| The runbook starts with a question about the latest deploy | Reduce damage | Person on call | 2026-11-24 |
