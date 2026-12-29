-- The idea of the outbox, step by step. Try it on an empty database, while the application is not running.

-- #region cancelled
BEGIN;
INSERT INTO pickup_order (branch, drink) VALUES ('q1', 'Peach tea');
INSERT INTO outbox_message (topic, message_key, payload) VALUES ('pickups', '7', 'Peach tea');
ROLLBACK;

SELECT (SELECT count(*) FROM pickup_order) AS orders,
       (SELECT count(*) FROM outbox_message) AS messages;
-- #endregion cancelled

-- #region placed
BEGIN;
INSERT INTO pickup_order (branch, drink) VALUES ('q1', 'Peach tea');
INSERT INTO outbox_message (topic, message_key, payload) VALUES ('pickups', '8', 'Peach tea');
COMMIT;

SELECT (SELECT count(*) FROM pickup_order) AS orders,
       (SELECT count(*) FROM outbox_message) AS messages;
-- #endregion placed

-- #region relay
SELECT message_key, payload FROM outbox_message WHERE sent_at IS NULL ORDER BY id;
-- Here the relay sends the message to Kafka and waits for the answer.
UPDATE outbox_message SET sent_at = now() WHERE message_key = '8';
SELECT count(*) AS waiting FROM outbox_message WHERE sent_at IS NULL;
-- #endregion relay
