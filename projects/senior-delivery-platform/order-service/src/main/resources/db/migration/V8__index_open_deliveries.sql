-- Writers wait while an index is built. On a big table use CREATE INDEX CONCURRENTLY, outside a transaction.
SET LOCAL lock_timeout = '3s';

CREATE INDEX ix_delivery_active_courier ON delivery (courier_id) WHERE status IN ('ASSIGNED', 'PICKED_UP');
CREATE INDEX ix_delivery_cancelling ON delivery (id) WHERE status = 'CANCELLING';
