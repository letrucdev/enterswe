-- The same change in steps. Both columns exist until nobody needs the old one.
DROP TABLE IF EXISTS drink;
DROP FUNCTION IF EXISTS copy_price();
CREATE TABLE drink (name TEXT PRIMARY KEY, price INTEGER);
INSERT INTO drink VALUES ('Iced black coffee', 25000);

-- #region expand
ALTER TABLE drink ADD COLUMN price_vnd INTEGER;
-- #endregion expand

-- #region trigger
CREATE FUNCTION copy_price() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    NEW.price_vnd := NEW.price;
    RETURN NEW;
END $$;

CREATE TRIGGER drink_price BEFORE INSERT OR UPDATE ON drink
    FOR EACH ROW EXECUTE FUNCTION copy_price();

-- The old version writes, and does not know price_vnd:
INSERT INTO drink (name, price) VALUES ('Latte', 45000);
SELECT * FROM drink;
-- #endregion trigger

-- #region migrate
UPDATE drink SET price_vnd = price WHERE price_vnd IS NULL;
-- #endregion migrate
SELECT * FROM drink;

-- #region contract
DROP TRIGGER drink_price ON drink;
DROP FUNCTION copy_price();
ALTER TABLE drink DROP COLUMN price;
-- #endregion contract
SELECT * FROM drink;
