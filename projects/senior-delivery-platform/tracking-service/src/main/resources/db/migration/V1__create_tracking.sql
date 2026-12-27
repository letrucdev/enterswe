-- A copy made for one question: what is the state of this code? It can be dropped and filled again by a replay.
CREATE TABLE tracking (
    delivery_id  BIGINT PRIMARY KEY,
    version      BIGINT      NOT NULL,
    code         VARCHAR(32) NOT NULL,
    status       VARCHAR(20) NOT NULL,
    courier_name VARCHAR(100),
    placed_at    TIMESTAMPTZ NOT NULL,
    assigned_at  TIMESTAMPTZ,
    picked_up_at TIMESTAMPTZ,
    closed_at    TIMESTAMPTZ,
    CONSTRAINT uq_tracking_code UNIQUE (code)
);
