-- Two ways to ask for the second page. Needs no table of the application.
-- #region data
CREATE TEMP TABLE bill (id INT, paid_at TIME);
INSERT INTO bill VALUES (1, '08:00'), (2, '09:00'), (3, '09:00'), (4, '10:00');
SELECT id, paid_at FROM bill ORDER BY paid_at DESC, id DESC LIMIT 2;
-- #endregion data

-- #region offset
INSERT INTO bill VALUES (5, '11:00');
SELECT id, paid_at FROM bill ORDER BY paid_at DESC, id DESC LIMIT 2 OFFSET 2;
-- #endregion offset

-- #region keyset
SELECT id, paid_at FROM bill
WHERE (paid_at, id) < ('09:00', 3)
ORDER BY paid_at DESC, id DESC
LIMIT 2;
-- #endregion keyset
