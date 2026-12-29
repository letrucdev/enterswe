-- Leaves nothing behind: everything is rolled back at the end.
BEGIN;
CREATE TEMP TABLE branch (id INTEGER PRIMARY KEY, name TEXT);
CREATE TEMP TABLE sale (id INTEGER PRIMARY KEY, branch_id INTEGER, drink TEXT);
INSERT INTO branch VALUES (1, 'Quận 1'), (2, 'Quận 3'), (3, 'Thủ Đức');
INSERT INTO sale VALUES (1, 1, 'Đen đá'), (2, 2, 'Cold brew'), (3, 1, 'Bạc xỉu'), (4, 1, 'Trà đào');

-- #region lateral
SELECT branch.name, newest.drink
FROM branch
CROSS JOIN LATERAL (
    SELECT drink FROM sale WHERE branch_id = branch.id ORDER BY id DESC LIMIT 2
) newest;
-- #endregion lateral

-- #region json
SELECT branch.name, newest.drinks
FROM branch
CROSS JOIN LATERAL (
    SELECT coalesce(json_agg(s.drink ORDER BY s.id DESC), '[]') AS drinks
    FROM (SELECT id, drink FROM sale WHERE branch_id = branch.id ORDER BY id DESC LIMIT 2) s
) newest;
-- #endregion json
ROLLBACK;
