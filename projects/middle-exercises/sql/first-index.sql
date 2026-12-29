-- The order inside a composite index, shown with ORDER BY. Needs no table of the application.
CREATE TEMP TABLE branch_bill (id INT, branch TEXT, paid_at TIME);
INSERT INTO branch_bill VALUES (1, 'q1', '08:00'), (2, 'q3', '08:30'), (3, 'q1', '09:00'), (4, 'q3', '09:30');

-- #region branch-first
SELECT branch, paid_at FROM branch_bill ORDER BY branch, paid_at;
-- #endregion branch-first

-- #region time-first
SELECT branch, paid_at FROM branch_bill ORDER BY paid_at, branch;
-- #endregion time-first
