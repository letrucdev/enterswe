-- #region revenue
CREATE TABLE daily_revenue (
    day    DATE   PRIMARY KEY,
    amount BIGINT NOT NULL
);
-- #endregion revenue

-- #region saga
CREATE TABLE catering (
    id          BIGINT      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    state       VARCHAR(20) NOT NULL,
    -- NULL: this state waits as long as it takes.
    deadline_at TIMESTAMPTZ
);

CREATE INDEX idx_catering_deadline ON catering (deadline_at) WHERE deadline_at IS NOT NULL;

-- Written together with the state. A relay sends them, like the outbox of level Middle.
CREATE TABLE catering_command (
    id          BIGINT      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    catering_id BIGINT      NOT NULL REFERENCES catering (id),
    command     VARCHAR(20) NOT NULL
);

CREATE INDEX idx_catering_command_catering ON catering_command (catering_id);
-- #endregion saga

-- #region events
CREATE TABLE card_event (
    card        VARCHAR(20) NOT NULL,
    version     INT         NOT NULL,
    -- The order of all events of all cards, for those who read along.
    position    BIGINT      GENERATED ALWAYS AS IDENTITY UNIQUE,
    type        VARCHAR(20) NOT NULL,
    data        JSONB       NOT NULL,
    occurred_at TIMESTAMPTZ NOT NULL,
    -- Two writers that saw the same state cannot both win.
    PRIMARY KEY (card, version)
);
-- #endregion events

-- #region projection
CREATE TABLE card_spending (
    day    DATE   PRIMARY KEY,
    amount BIGINT NOT NULL
);

CREATE TABLE projection_position (
    name     VARCHAR(50) PRIMARY KEY,
    position BIGINT      NOT NULL
);
-- #endregion projection

CREATE TABLE member_points (
    phone  VARCHAR(20) PRIMARY KEY,
    branch VARCHAR(20) NOT NULL,
    points INT         NOT NULL DEFAULT 0
);

CREATE TABLE points_entry (
    receipt VARCHAR(30) PRIMARY KEY,
    phone   VARCHAR(20) NOT NULL REFERENCES member_points (phone),
    points  INT         NOT NULL
);

CREATE INDEX idx_points_entry_phone ON points_entry (phone);

CREATE TABLE seen_key (
    key     VARCHAR(400) PRIMARY KEY,
    seen_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
