-- #region index
CREATE TEMP TABLE receipt (id int, total int);
INSERT INTO receipt SELECT n, 30000 FROM generate_series(1, 100000) n;
ANALYZE receipt;

EXPLAIN (ANALYZE, COSTS OFF) SELECT * FROM receipt WHERE id = 7;

CREATE INDEX ix_receipt_id ON receipt (id);

EXPLAIN (ANALYZE, COSTS OFF) SELECT * FROM receipt WHERE id = 7;
-- #endregion index
