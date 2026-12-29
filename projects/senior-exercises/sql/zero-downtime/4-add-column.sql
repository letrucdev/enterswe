-- Terminal 2, while the report runs.
-- #region timeout
SET lock_timeout = '3s';
ALTER TABLE drink ADD COLUMN size TEXT;
-- #endregion timeout
