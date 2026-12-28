-- Run on an empty database that already has sql/schema.sql. Everything is rolled back.
BEGIN;

INSERT INTO sale (sold_at, status, total)
SELECT timestamptz '2026-01-01 00:00+07' + n * interval '157 seconds', 'PAID', 30000 + n % 50000
FROM generate_series(1, 200000) n;
ANALYZE sale;

-- #region wrapped
EXPLAIN (ANALYZE, COSTS OFF)
SELECT sum(total) FROM sale
WHERE (sold_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date = '2026-12-15';
-- #endregion wrapped

-- #region range
EXPLAIN (ANALYZE, COSTS OFF)
SELECT sum(total) FROM sale
WHERE sold_at >= '2026-12-15 00:00+07' AND sold_at < '2026-12-16 00:00+07';
-- #endregion range

-- #region offset
EXPLAIN (ANALYZE, COSTS OFF)
SELECT id, sold_at, total FROM sale
ORDER BY sold_at DESC, id DESC
LIMIT 20 OFFSET 150000;
-- #endregion offset

-- #region keyset
EXPLAIN (ANALYZE, COSTS OFF)
SELECT id, sold_at, total FROM sale
WHERE (sold_at, id) < ((SELECT sold_at FROM sale WHERE id = 50001), 50001)
ORDER BY sold_at DESC, id DESC
LIMIT 20;
-- #endregion keyset

ROLLBACK;
