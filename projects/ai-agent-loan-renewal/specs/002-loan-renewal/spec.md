## Context

Members often call to keep a book longer. The librarian has to record a return and lend the book again, so the loan history is wrong: one reading becomes two loans.

## Goals

The librarian can renew an open loan, and it stays one loan.

## Out of scope

- Members renewing by themselves. The API is still for the librarian only.
- Refusing a renewal when someone else is waiting for the book, because the system has no reservations yet.
- Undoing a renewal.

## Business rules

The codes continue from specification 001.

| Code | Rule | Error code when broken |
|---|---|---|
| BR-11 | Only an open loan can be renewed. | `LOAN_ALREADY_RETURNED` |
| BR-12 | A locked member cannot renew. | `MEMBER_LOCKED` |
| BR-13 | An overdue loan cannot be renewed. Exactly at `dueAt` the loan is not overdue yet. | `LOAN_OVERDUE` |
| BR-14 | A loan can be renewed at most once. | `RENEWAL_LIMIT_REACHED` |
| BR-15 | The new due time is the old due time plus exactly 14 days (14 x 24 hours), not counted from the time of the renewal. | |

The system checks in this order: the loan exists, BR-11, BR-12, BR-13, BR-14. The first error found is the one returned.

## Use cases

### UC-07 Renew a loan

- **Actor:** Librarian
- **Main flow:** The librarian sends the loan id. The system checks the rules in the order above, moves the due time by BR-15 and returns the loan with the new due time and the number of renewals.
- **Error flow:** A loan that does not exist returns 404. A broken rule returns 409, and the loan stays as it was.
- **Result:** The available copies of the book do not change.

## Acceptance criteria

- **AC-09:** Given a loan that is not overdue, when it is renewed, then the new due time is exactly 14 days after the old one and the number of renewals is 1.
- **AC-10:** Given a loan that was renewed once, when it is renewed again, then the answer is 409 with the code `RENEWAL_LIMIT_REACHED` and the due time does not change.
- **AC-11:** Given an overdue loan, when it is renewed, then the answer is 409 with the code `LOAN_OVERDUE`.
- **AC-12:** Given a loan that is not overdue, when two renewal requests arrive at the same time, then only one of them succeeds.
- **AC-13:** Given a loan that existed before the upgrade, when it is viewed, then its number of renewals is 0.
