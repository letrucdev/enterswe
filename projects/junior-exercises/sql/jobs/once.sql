-- Uses temporary tables only, so it runs in any database.
BEGIN;
CREATE TEMP TABLE member (id int, birthday date);
CREATE TEMP TABLE gift (member_id int, year int, PRIMARY KEY (member_id, year));
CREATE TEMP TABLE bill (id int, status text);
INSERT INTO member VALUES (1, '1999-03-01'), (2, '2000-03-02');
INSERT INTO bill VALUES (1, 'UNPAID');

-- #region guarded-update
UPDATE bill SET status = 'EXPIRED' WHERE status = 'UNPAID';
UPDATE bill SET status = 'EXPIRED' WHERE status = 'UNPAID';
-- #endregion guarded-update

-- #region on-conflict
INSERT INTO gift (member_id, year)
SELECT id, 2027 FROM member
WHERE extract(MONTH FROM birthday) = 3 AND extract(DAY FROM birthday) = 1
ON CONFLICT DO NOTHING;

INSERT INTO gift (member_id, year)
SELECT id, 2027 FROM member
WHERE extract(MONTH FROM birthday) = 3 AND extract(DAY FROM birthday) = 1
ON CONFLICT DO NOTHING;
-- #endregion on-conflict

ROLLBACK;
