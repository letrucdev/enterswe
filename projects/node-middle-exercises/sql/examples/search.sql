-- Leaves nothing behind: everything is rolled back at the end.
BEGIN;
CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE TEMP TABLE drink (name TEXT);
INSERT INTO drink VALUES ('Café crème'), ('Peach tea'), ('Crème brûlée latte');

-- #region words
SELECT to_tsvector('simple', unaccent('Crème brûlée latte'));
-- #endregion words

-- #region search
SELECT name FROM drink
WHERE to_tsvector('simple', unaccent(name)) @@ plainto_tsquery('simple', unaccent('creme'));
-- #endregion search

-- Whole words only
SELECT count(*) FROM drink WHERE to_tsvector('simple', unaccent(name)) @@ plainto_tsquery('simple', 'cr');
ROLLBACK;
