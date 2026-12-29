-- Leaves nothing behind: everything is rolled back at the end.
BEGIN;
CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE TEMP TABLE drink (name TEXT);
INSERT INTO drink VALUES ('Cà phê muối'), ('Trà đào'), ('Cà phê sữa đá');

-- #region words
SELECT to_tsvector('simple', unaccent('Cà phê muối'));
-- #endregion words

-- #region search
SELECT name FROM drink
WHERE to_tsvector('simple', unaccent(name)) @@ plainto_tsquery('simple', unaccent('ca phe'));
-- #endregion search

-- Whole words only
SELECT count(*) FROM drink WHERE to_tsvector('simple', unaccent(name)) @@ plainto_tsquery('simple', 'ph');
ROLLBACK;
