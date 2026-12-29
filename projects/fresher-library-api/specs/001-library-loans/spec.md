## Context

A small library records loans in a paper notebook. The librarian cannot tell at once which book is still on the shelf or who is holding an overdue book. The new system is an internal REST API that replaces the notebook.

## Goals

- The librarian sees the available copies of a book as soon as they search for it.
- Every loan and every return is recorded and cannot be edited by hand.
- The system checks the lending rules, so nobody has to remember them.

## Out of scope

- Sign-in and authorization. The API runs only on the internal network. The Junior project teaches this part.
- Fines, reservations, reminder emails.
- A user interface.
- Tracking single copies (a barcode for each one). The system only counts copies.

## Glossary

| Term | Name in code | Meaning |
|---|---|---|
| Book | `Book` | One title, identified by its ISBN. It can have several copies. |
| Copy | `totalCopies` | The number of physical copies of a book. |
| Member | `Member` | A person who may borrow books. |
| Loan | `Loan` | One member borrows one copy of one book. |
| Open loan | `returnedAt` is empty | The book has not been returned. |
| Overdue | `overdue` | An open loan that is past its `dueAt` time. |

## Business rules

| Code | Rule | Error code when broken |
|---|---|---|
| BR-01 | An ISBN has exactly 13 digits and is unique. | `VALIDATION_FAILED`, `ISBN_EXISTS` |
| BR-02 | Total copies are from 1 to 1000 and not fewer than the copies on loan. | `VALIDATION_FAILED`, `COPIES_BELOW_BORROWED` |
| BR-03 | A locked member cannot borrow. | `MEMBER_LOCKED` |
| BR-04 | A member has at most 3 open loans. | `LOAN_LIMIT_REACHED` |
| BR-05 | A book is lent only when at least one copy is left. | `BOOK_UNAVAILABLE` |
| BR-06 | A member does not hold two copies of the same book. | `BOOK_ALREADY_BORROWED` |
| BR-07 | The due time is exactly 14 days (14 x 24 hours) after the time of borrowing. | |
| BR-08 | A loan can be returned only once. | `LOAN_ALREADY_RETURNED` |
| BR-09 | A member with an overdue book cannot borrow more. | `MEMBER_HAS_OVERDUE` |
| BR-10 | A member's email is unique, ignoring case. | `EMAIL_EXISTS` |

When a book is borrowed, the system checks in this order: the member exists, the book exists, BR-03, BR-09, BR-04, BR-06, BR-05. The first error found is the one returned.

## Use cases

### UC-01 Manage books

- **Actor:** Librarian
- **Main flow:** The librarian enters the ISBN, title, author and number of copies. The system checks BR-01 and BR-02, saves the book and returns its id.
- **Alternative flow:** Edit an existing book. The system also checks BR-02 against the copies on loan.
- **Result:** The book can be found right after it is saved.

### UC-02 Search books

- **Actor:** Librarian
- **Main flow:** The librarian enters a keyword. The system returns the books whose title or author contains the keyword, with their available copies, sorted by title, in pages.
- **Alternative flow:** An empty keyword returns every book.

### UC-03 Manage members

- **Actor:** Librarian
- **Main flow:** The librarian enters the full name and email. The system checks BR-10 and creates the member with the status `ACTIVE`.
- **Alternative flow:** Lock or unlock a member. Open loans do not change.

### UC-04 Borrow a book

- **Actor:** Librarian
- **Precondition:** The book and the member are already in the system.
- **Main flow:** The librarian sends the member id and the book id. The system checks the rules in the order above, creates the loan and sets the due time by BR-07.
- **Error flow:** When a rule is broken, no loan is created and the matching error code is returned.
- **Result:** The book has one available copy fewer.

### UC-05 Return a book

- **Actor:** Librarian
- **Main flow:** The librarian sends the loan id. The system records the return time.
- **Error flow:** A loan that was already returned gives the error of BR-08.
- **Result:** The book has one available copy more.

### UC-06 View loans

- **Actor:** Librarian
- **Main flow:** The librarian filters by member, or shows only overdue loans. The newest loan comes first, in pages.

## Acceptance criteria

- **AC-01:** Given a book with 1 copy, when a member borrows it, then 0 copies are available and the loan is due in 14 days.
- **AC-02:** Given a book with 0 available copies, when another member borrows it, then the answer is 409 with the code `BOOK_UNAVAILABLE` and no new loan exists.
- **AC-03:** Given a member who holds 3 books that are not overdue, when they borrow a fourth, then the answer is 409 with the code `LOAN_LIMIT_REACHED`.
- **AC-04:** Given a member with one overdue loan, when they borrow again, then the answer is 409 with the code `MEMBER_HAS_OVERDUE`.
- **AC-05:** Given an open loan, when the book is returned, then one more copy is available. A second return gets 409 with the code `LOAN_ALREADY_RETURNED`.
- **AC-06:** Given a book with exactly 1 copy left, when two members borrow it at the same time, then only one succeeds.
- **AC-07:** When a book is created with a 3-digit ISBN and an empty title, then the answer is 400 and the field `errors` names both problems.
- **AC-08:** When overdue loans are listed, then returned loans do not appear, even those returned late.

## Non-functional requirements

- Times are stored in UTC and returned in ISO 8601 form.
- A page has at most 50 items.
- The list of books must not run one SQL statement for each row (N+1).
- Errors use the Problem Details format (RFC 9457).
