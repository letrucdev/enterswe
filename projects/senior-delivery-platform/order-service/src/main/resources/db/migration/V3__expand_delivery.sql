-- The old application keeps working during V3 to V8. Nothing it uses may disappear or change its meaning.
-- Each file is one transaction and keeps its locks until the end, so each one is short and locks one table.

-- #region expand
-- Never wait long for a lock: every request that comes later would wait behind us.
SET LOCAL lock_timeout = '3s';

ALTER TABLE delivery ADD COLUMN version BIGINT NOT NULL DEFAULT 1;
ALTER TABLE delivery ADD COLUMN courier_name VARCHAR(100);
ALTER TABLE delivery ADD COLUMN cancelling_at TIMESTAMPTZ;

-- NOT VALID: new rows are checked from now on, the existing ones in V4.
ALTER TABLE delivery DROP CONSTRAINT ck_delivery_status;
ALTER TABLE delivery ADD CONSTRAINT ck_delivery_status
    CHECK (status IN ('PLACED', 'ASSIGNED', 'PICKED_UP', 'DELIVERED', 'CANCELLING', 'CANCELLED')) NOT VALID;
-- #endregion expand

-- News about two deliveries of one courier may arrive in any order once couriers live in another database.
-- dispatch-service keeps the rule "one delivery per courier" (BR-05). Until then the assigner locks the courier.
DROP INDEX uq_delivery_active_courier;
