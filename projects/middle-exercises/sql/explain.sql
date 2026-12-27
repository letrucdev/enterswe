-- Run sql/seed.sql first. Nothing here is kept: the transaction ends with ROLLBACK.
BEGIN;
SET LOCAL max_parallel_workers_per_gather = 0;

-- #region offset
EXPLAIN (ANALYZE, COSTS OFF, BUFFERS OFF)
SELECT id, amount FROM sale
WHERE branch = 'q1'
ORDER BY paid_at DESC, id DESC
LIMIT 20 OFFSET 150000;
-- #endregion offset

-- #region keyset
EXPLAIN (ANALYZE, COSTS OFF, BUFFERS OFF)
SELECT id, amount FROM sale
WHERE branch = 'q1' AND (paid_at, id) < ('2026-03-01 00:00+00', 0)
ORDER BY paid_at DESC, id DESC
LIMIT 20;
-- #endregion keyset

-- #region order
-- The same columns in another order: the rows of the branch are scattered over the whole index.
DROP INDEX ix_sale_branch_paid;
CREATE INDEX ix_sale_paid_branch ON sale (paid_at DESC, id DESC, branch);
EXPLAIN (ANALYZE, COSTS OFF, BUFFERS OFF)
SELECT count(*) FROM sale
WHERE branch = 'q3' AND amount > 0;
-- #endregion order

ROLLBACK;
