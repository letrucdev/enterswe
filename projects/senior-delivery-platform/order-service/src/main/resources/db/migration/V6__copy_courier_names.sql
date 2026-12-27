-- After the trigger: every row written from now on is right, so only the older ones are left.
UPDATE delivery d SET courier_name = c.name
FROM courier c
WHERE c.id = d.courier_id AND d.courier_name IS NULL;
