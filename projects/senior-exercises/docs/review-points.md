# Review: PointsService

Thank you, the names and the flow are very easy to follow. Four things need a fix before the merge.

**Must fix**

1. `add`: when two receipts of the same customer arrive at the same time, the points of one of them are lost. Both read 100, then both write 110. Let the database add: `SET points = points + ?`. Please add a test with parallel calls, and that test must fail with the current code.
2. `add`: when the counter sends a receipt again, the customer gets the points twice. The `points_entry` table already has the receipt code as its primary key. Insert the row there first, and stop if it is a duplicate.
3. `search`: a string is concatenated into SQL. Typing `' OR '1%'='1` shows the customers of every branch.
4. `add`: `catch (Exception)` swallows the error. The counter gets 200 although the points were not added, and nobody knows.

**Should fix**

5. The log contains the customer's phone number. That is personal data, and many people can read the logs. The receipt code is enough to search for.

**Nit:** `p` could be named `points`.

**Question:** do points expire? The specification does not say. If they do, it should be answered before the table is final.
