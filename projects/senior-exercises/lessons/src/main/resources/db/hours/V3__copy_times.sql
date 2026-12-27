-- #region copy
UPDATE branch
SET opens_at  = split_part(opening_hours, '-', 1)::time,
    closes_at = split_part(opening_hours, '-', 2)::time
WHERE opens_at IS NULL;
-- #endregion copy
