-- 300.000 sales of one branch and one drink, for sql/explain.sql and the load tests.
TRUNCATE sale, drink RESTART IDENTITY;

INSERT INTO drink (name, price) VALUES ('White coffee', 35000);

INSERT INTO sale (branch, drink, amount, paid_at)
SELECT CASE WHEN n % 3 = 0 THEN 'q3' ELSE 'q1' END,
       'White coffee',
       35000,
       TIMESTAMPTZ '2026-01-01 00:00+00' + n * INTERVAL '1 minute'
FROM generate_series(1, 300000) AS n;

ANALYZE sale;
