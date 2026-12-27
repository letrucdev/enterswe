-- Run in an empty database that has the tables of V1. Everything is rolled back at the end.
BEGIN;

INSERT INTO sale (sold_at, status, total)
SELECT timestamptz '2027-01-01 00:00+07' - n * interval '5 minutes',
       CASE WHEN n % 50 = 0 THEN 'UNPAID' ELSE 'PAID' END,
       30000
FROM generate_series(1, 200000) AS n;
ANALYZE sale;

-- #region wrapped
-- 1. The filter wraps the column in an expression: the index on sold_at cannot help.
EXPLAIN (ANALYZE, COSTS OFF, BUFFERS OFF)
SELECT count(*), sum(total)
FROM sale
WHERE (sold_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date = date '2026-12-15';

-- #endregion wrapped

-- #region range
-- 2. The same day as a range: the index gives exactly the rows of the day.
EXPLAIN (ANALYZE, COSTS OFF, BUFFERS OFF)
SELECT count(*), sum(total)
FROM sale
WHERE sold_at >= timestamptz '2026-12-15 00:00+07'
  AND sold_at < timestamptz '2026-12-16 00:00+07';

-- #endregion range

-- #region wide
-- 3. A range that covers most of the table: reading all of it is cheaper than the index.
EXPLAIN (ANALYZE, COSTS OFF, BUFFERS OFF)
SELECT count(*), sum(total)
FROM sale
WHERE sold_at >= timestamptz '2025-06-01 00:00+07';

-- #endregion wide

ROLLBACK;
