-- Search without accents, one step at a time. The migration has already created the extension unaccent.
-- #region like
SELECT 'Cà phê trứng' LIKE '%ca phe%' AS found;
-- #endregion like

-- #region words
SELECT unaccent('Cà phê trứng');
SELECT to_tsvector('simple', unaccent('Cà phê trứng'));
-- #endregion words

-- #region match
SELECT to_tsvector('simple', unaccent('Cà phê trứng')) @@ websearch_to_tsquery('simple', 'trung ca') AS found;
SELECT to_tsvector('simple', unaccent('Cà phê trứng')) @@ websearch_to_tsquery('simple', 'ca phe -trung') AS found;
-- #endregion match
