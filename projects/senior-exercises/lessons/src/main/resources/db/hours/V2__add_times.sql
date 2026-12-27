-- #region expand
ALTER TABLE branch
    ADD COLUMN opens_at  TIME,
    ADD COLUMN closes_at TIME;

-- Both versions of the application write. Each one leaves the other form empty or old, so the database keeps them equal.
CREATE FUNCTION sync_branch_hours() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        IF NEW.opens_at IS NULL THEN
            NEW.opens_at := split_part(NEW.opening_hours, '-', 1)::time;
            NEW.closes_at := split_part(NEW.opening_hours, '-', 2)::time;
        ELSE
            NEW.opening_hours := to_char(NEW.opens_at, 'HH24:MI') || '-' || to_char(NEW.closes_at, 'HH24:MI');
        END IF;
    ELSIF NEW.opening_hours IS DISTINCT FROM OLD.opening_hours THEN
        NEW.opens_at := split_part(NEW.opening_hours, '-', 1)::time;
        NEW.closes_at := split_part(NEW.opening_hours, '-', 2)::time;
    ELSE
        NEW.opening_hours := to_char(NEW.opens_at, 'HH24:MI') || '-' || to_char(NEW.closes_at, 'HH24:MI');
    END IF;
    RETURN NEW;
END $$;

CREATE TRIGGER branch_hours BEFORE INSERT OR UPDATE ON branch
    FOR EACH ROW EXECUTE FUNCTION sync_branch_hours();
-- #endregion expand
