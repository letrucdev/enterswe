-- Reads the whole table, but others can keep writing. That is why it is not part of V3.
ALTER TABLE delivery VALIDATE CONSTRAINT ck_delivery_status;
