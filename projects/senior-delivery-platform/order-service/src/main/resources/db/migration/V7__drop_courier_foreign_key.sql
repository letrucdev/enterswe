-- Dropping a foreign key locks both tables. A request that holds one and wants the other would deadlock with us.

-- #region retry
-- We give up long before PostgreSQL looks for deadlocks (1 s), let the requests pass and try again.
SET LOCAL lock_timeout = '200ms';

DO $$
BEGIN
    FOR attempt IN 1..50 LOOP
        BEGIN
            ALTER TABLE delivery DROP CONSTRAINT fk_delivery_courier;
            RETURN;
        EXCEPTION WHEN lock_not_available THEN
            -- Leaving this block has released what we already held.
            PERFORM pg_sleep(0.1);
        END;
    END LOOP;
    RAISE EXCEPTION 'The tables were too busy, start the application again';
END
$$;
-- #endregion retry
