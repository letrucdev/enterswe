SET LOCAL lock_timeout = '3s';

-- #region trigger
-- The old application does not know the new column. Until it is gone, the database fills it in.
CREATE FUNCTION fill_courier_name() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.courier_id IS NOT NULL AND NEW.courier_name IS NULL THEN
        NEW.courier_name := (SELECT name FROM courier WHERE id = NEW.courier_id);
    END IF;
    RETURN NEW;
END
$$;

CREATE TRIGGER tr_delivery_courier_name BEFORE INSERT OR UPDATE OF courier_id ON delivery
    FOR EACH ROW EXECUTE FUNCTION fill_courier_name();
-- #endregion trigger
