-- Run on an empty database that already has sql/schema.sql: 400,000 orders, of which 400 are still open.
INSERT INTO cafe_order (customer_id, status, created_at)
SELECT 'customer-' || n % 5000, CASE WHEN n % 1000 = 0 THEN 'PAID' ELSE 'PICKED_UP' END,
       timestamptz '2026-01-01 00:00+07' + n * interval '1 minute'
FROM generate_series(1, 400000) n;

-- #region query
PREPARE open_orders AS
SELECT id, created_at FROM cafe_order WHERE status = 'PAID' ORDER BY created_at LIMIT 50;
-- #endregion query

-- Without an index
VACUUM ANALYZE cafe_order;
EXPLAIN (ANALYZE, COSTS OFF, BUFFERS) EXECUTE open_orders;

-- #region created-at
CREATE INDEX ix_created_at ON cafe_order (created_at);
-- #endregion created-at
EXPLAIN (ANALYZE, COSTS OFF, BUFFERS) EXECUTE open_orders;

-- #region composite
CREATE INDEX ix_status ON cafe_order (status, created_at);
-- #endregion composite
EXPLAIN (ANALYZE, COSTS OFF, BUFFERS) EXECUTE open_orders;

-- #region partial
CREATE INDEX ix_open ON cafe_order (created_at) INCLUDE (id) WHERE status = 'PAID';
-- #endregion partial
DROP INDEX ix_status;
VACUUM ANALYZE cafe_order;
EXPLAIN (ANALYZE, COSTS OFF, BUFFERS) EXECUTE open_orders;

CREATE INDEX ix_status ON cafe_order (status, created_at);
SELECT relname, pg_size_pretty(pg_relation_size(oid)) FROM pg_class WHERE relname IN ('cafe_order', 'ix_status', 'ix_open');
