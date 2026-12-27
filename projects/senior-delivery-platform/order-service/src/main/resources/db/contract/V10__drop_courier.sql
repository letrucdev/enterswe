-- The foreign key of courier also locks zone_fee, which every order reads. The same care as in V7.
SET LOCAL lock_timeout = '200ms';

DO $$
BEGIN
    FOR attempt IN 1..50 LOOP
        BEGIN
            DROP TABLE courier;
            DROP TABLE dispatch_owner;
            RETURN;
        EXCEPTION WHEN lock_not_available THEN
            PERFORM pg_sleep(0.1);
        END;
    END LOOP;
    RAISE EXCEPTION 'The tables were too busy, start the application again';
END
$$;
