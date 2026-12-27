-- Runs only when no running instance has the profile "migration" any more. There is no way back after it.
SET LOCAL lock_timeout = '3s';

DROP TRIGGER tr_delivery_courier_name ON delivery;
DROP FUNCTION fill_courier_name();
DROP TABLE courier;
DROP TABLE dispatch_owner;
DROP INDEX ix_delivery_active_courier;
