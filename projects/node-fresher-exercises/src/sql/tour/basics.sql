-- Run with psql. The tables are temporary: they disappear when psql ends.
-- #region table
CREATE TEMP TABLE category (id INTEGER, name TEXT);
CREATE TEMP TABLE drink (id INTEGER, category_id INTEGER, name TEXT, price INTEGER);

INSERT INTO category VALUES (1, 'Coffee'), (2, 'Tea');
INSERT INTO drink VALUES (1, 1, 'Iced black coffee', 25000), (2, 1, 'White coffee', 35000), (3, 2, 'Peach tea', 45000);
-- #endregion table

-- #region select
SELECT name, price FROM drink WHERE price < 40000;
-- #endregion select

-- #region update
UPDATE drink SET price = 30000 WHERE id = 1;
SELECT name, price FROM drink WHERE id = 1;
-- #endregion update

-- #region join
SELECT drink.name, category.name AS category
FROM drink
JOIN category ON category.id = drink.category_id
ORDER BY drink.id;
-- #endregion join
