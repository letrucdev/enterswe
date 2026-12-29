-- One statement renames the column, and the old version of the application breaks at once.
DROP TABLE IF EXISTS drink;

-- #region rename
CREATE TABLE drink (name TEXT PRIMARY KEY, price INTEGER);
INSERT INTO drink VALUES ('Iced black coffee', 25000);

ALTER TABLE drink RENAME COLUMN price TO price_vnd;

-- The old version still sends this:
SELECT price FROM drink;
-- #endregion rename
