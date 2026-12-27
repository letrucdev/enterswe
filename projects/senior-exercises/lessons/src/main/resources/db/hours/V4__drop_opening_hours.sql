-- #region contract
DROP TRIGGER branch_hours ON branch;
DROP FUNCTION sync_branch_hours();

ALTER TABLE branch
    ALTER COLUMN opens_at SET NOT NULL,
    ALTER COLUMN closes_at SET NOT NULL,
    DROP COLUMN opening_hours;
-- #endregion contract
