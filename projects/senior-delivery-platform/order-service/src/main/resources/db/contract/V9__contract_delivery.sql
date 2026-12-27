-- V9 and V10 run only when no running instance has the profile "migration" any more. There is no way back.
SET LOCAL lock_timeout = '3s';

DROP TRIGGER tr_delivery_courier_name ON delivery;
DROP FUNCTION fill_courier_name();
DROP INDEX ix_delivery_active_courier;
