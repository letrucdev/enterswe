-- #region composite
CREATE TEMP TABLE receipt (table_no int, id int, total int);
INSERT INTO receipt SELECT n % 100, n, 30000 FROM generate_series(1, 100000) n;
CREATE INDEX ix_receipt_table_id ON receipt (table_no, id);
ANALYZE receipt;

EXPLAIN (COSTS OFF) SELECT * FROM receipt WHERE table_no = 7 AND id = 7;

EXPLAIN (COSTS OFF) SELECT * FROM receipt WHERE id = 7;
-- #endregion composite
