-- Terminal 1: a report that runs for 20 seconds and holds a lock on the table until its end.
SELECT count(*), pg_sleep(20) FROM drink;
