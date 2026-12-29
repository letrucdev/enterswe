CREATE TABLE table_order (
    id           INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    table_number INTEGER NOT NULL,
    status       VARCHAR(10) NOT NULL DEFAULT 'OPEN'
);

-- #region index
-- At most one open order for each table. Paid orders do not count.
CREATE UNIQUE INDEX uq_open_order ON table_order (table_number) WHERE status = 'OPEN';
-- #endregion index
