-- Run in a database that has the tables of V1. Everything is rolled back at the end.
BEGIN;

-- #region join-table
INSERT INTO drink (id, name) VALUES (901, 'Peach tea'), (902, 'Iced coffee');
INSERT INTO tag (id, name) VALUES (901, 'cold'), (902, 'less sugar');
INSERT INTO drink_tag (drink_id, tag_id) VALUES (901, 901), (901, 902), (902, 901);

SELECT d.name AS drink, t.name AS tag
FROM drink d
JOIN drink_tag dt ON dt.drink_id = d.id
JOIN tag t ON t.id = dt.tag_id
ORDER BY d.id, t.id;
-- #endregion join-table

-- #region all-tags
SELECT d.name, count(*) AS matched
FROM drink d
JOIN drink_tag dt ON dt.drink_id = d.id
JOIN tag t ON t.id = dt.tag_id
WHERE t.name IN ('cold', 'less sugar')
GROUP BY d.id, d.name
HAVING count(*) = 2;
-- #endregion all-tags

-- #region calendar
WITH sold (day, total) AS (VALUES (date '2027-02-01', 40000), (date '2027-02-03', 10000))
SELECT c.day::date AS day, coalesce(sum(s.total), 0) AS total
FROM generate_series(date '2027-02-01', date '2027-02-03', interval '1 day') AS c(day)
LEFT JOIN sold s ON s.day = c.day::date
GROUP BY c.day
ORDER BY c.day;
-- #endregion calendar

-- #region zone
SET LOCAL TIME ZONE 'UTC';
SELECT sold_at,
       sold_at::date AS utc_day,
       (sold_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date AS cafe_day
FROM (VALUES (timestamptz '2027-02-01 06:30+07')) AS s(sold_at);
-- #endregion zone

ROLLBACK;
