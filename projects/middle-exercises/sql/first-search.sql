-- Search without accents, one step at a time. The migration has already created the extension unaccent.
-- #region like
SELECT 'Crème brûlée latte' LIKE '%creme brulee%' AS found;
-- #endregion like

-- #region words
SELECT unaccent('Crème brûlée latte');
SELECT to_tsvector('simple', unaccent('Crème brûlée latte'));
-- #endregion words

-- #region match
SELECT to_tsvector('simple', unaccent('Crème brûlée latte')) @@ websearch_to_tsquery('simple', 'latte creme') AS found;
SELECT to_tsvector('simple', unaccent('Crème brûlée latte')) @@ websearch_to_tsquery('simple', 'creme brulee -latte') AS found;
-- #endregion match
