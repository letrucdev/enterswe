-- Do not run this file as a whole. Open two psql windows and type the lines of each window, from top to bottom.

-- #region data
TRUNCATE barista;
INSERT INTO barista VALUES ('An', true), ('Binh', true);
-- #endregion data

-- #region read-committed
-- Window A
BEGIN;
SELECT count(*) FROM barista WHERE on_duty;
-- Window B
UPDATE barista SET on_duty = false WHERE name = 'Binh';
-- Window A
SELECT count(*) FROM barista WHERE on_duty;
COMMIT;
-- #endregion read-committed

-- #region repeatable-read
-- Window A
BEGIN ISOLATION LEVEL REPEATABLE READ;
SELECT count(*) FROM barista WHERE on_duty;
-- Window B
UPDATE barista SET on_duty = false WHERE name = 'Binh';
-- Window A
SELECT count(*) FROM barista WHERE on_duty;
COMMIT;
-- #endregion repeatable-read

-- #region skew
-- Window A
BEGIN ISOLATION LEVEL REPEATABLE READ;
SELECT count(*) FROM barista WHERE on_duty;
-- Window B
BEGIN ISOLATION LEVEL REPEATABLE READ;
SELECT count(*) FROM barista WHERE on_duty;
UPDATE barista SET on_duty = false WHERE name = 'Binh';
COMMIT;
-- Window A
UPDATE barista SET on_duty = false WHERE name = 'An';
COMMIT;
SELECT count(*) FROM barista WHERE on_duty;
-- #endregion skew

-- #region wallets
TRUNCATE wallet RESTART IDENTITY;
INSERT INTO wallet (points) VALUES (1000), (1000);
-- #endregion wallets

-- #region deadlock
-- Window A
BEGIN;
UPDATE wallet SET points = points - 5 WHERE id = 1;
-- Window B
BEGIN;
UPDATE wallet SET points = points - 5 WHERE id = 2;
UPDATE wallet SET points = points + 5 WHERE id = 1;
-- Window A
UPDATE wallet SET points = points + 5 WHERE id = 2;
-- #endregion deadlock

-- #region jobs
TRUNCATE brew_job RESTART IDENTITY;
INSERT INTO brew_job (drink) VALUES ('White coffee'), ('Peach tea');
-- #endregion jobs

-- #region skip
-- Window A
BEGIN;
SELECT id, drink FROM brew_job ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED;
-- Window B
SELECT id, drink FROM brew_job ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED;
-- Window A
COMMIT;
-- #endregion skip
