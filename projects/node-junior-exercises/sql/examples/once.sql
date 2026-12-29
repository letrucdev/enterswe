-- #region insert
CREATE TEMP TABLE gift (customer int, year int, PRIMARY KEY (customer, year));

-- Run the same job twice.
INSERT INTO gift SELECT id, 2027 FROM (VALUES (1), (2)) AS due(id)
ON CONFLICT DO NOTHING RETURNING customer;

INSERT INTO gift SELECT id, 2027 FROM (VALUES (1), (2)) AS due(id)
ON CONFLICT DO NOTHING RETURNING customer;
-- #endregion insert

-- #region update
CREATE TEMP TABLE bill (id int, status text);
INSERT INTO bill VALUES (1, 'UNPAID');

UPDATE bill SET status = 'EXPIRED' WHERE status = 'UNPAID';
UPDATE bill SET status = 'EXPIRED' WHERE status = 'UNPAID';
-- #endregion update
