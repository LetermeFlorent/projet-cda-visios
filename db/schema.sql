BEGIN;

CREATE TYPE user_role AS ENUM ('admin', 'trainer');
CREATE TYPE session_status AS ENUM ('planned', 'running', 'done', 'failed');

CREATE TABLE app_user (
    id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email         text        NOT NULL CHECK (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' AND length(email) <= 254),
    display_name  text        NOT NULL CHECK (length(display_name) BETWEEN 1 AND 100),
    password_hash text        NOT NULL,
    role          user_role   NOT NULL DEFAULT 'trainer',
    active        boolean     NOT NULL DEFAULT true,
    created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX app_user_email_key ON app_user (lower(email));

CREATE TABLE team (
    id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name       text        NOT NULL UNIQUE CHECK (length(name) BETWEEN 1 AND 100),
    active     boolean     NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE channel (
    id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    team_id    bigint      NOT NULL REFERENCES team (id) ON DELETE RESTRICT,
    name       text        NOT NULL CHECK (length(name) BETWEEN 1 AND 100),
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (team_id, name)
);

CREATE TABLE team_member (
    team_id bigint NOT NULL REFERENCES team (id) ON DELETE CASCADE,
    user_id bigint NOT NULL REFERENCES app_user (id) ON DELETE CASCADE,
    PRIMARY KEY (team_id, user_id)
);
CREATE INDEX team_member_user_idx ON team_member (user_id);

CREATE TABLE meeting (
    id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    channel_id bigint      NOT NULL REFERENCES channel (id) ON DELETE RESTRICT,
    title      text        NOT NULL CHECK (length(title) BETWEEN 1 AND 200),
    starts_at  timestamptz NOT NULL,
    ends_at    timestamptz NOT NULL,
    created_by bigint      NOT NULL REFERENCES app_user (id) ON DELETE RESTRICT,
    created_at timestamptz NOT NULL DEFAULT now(),
    CHECK (ends_at > starts_at)
);
CREATE INDEX meeting_channel_start_idx ON meeting (channel_id, starts_at);

CREATE TABLE bot_session (
    id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    meeting_id     bigint         NOT NULL REFERENCES meeting (id) ON DELETE CASCADE,
    requested_by   bigint         NOT NULL REFERENCES app_user (id) ON DELETE RESTRICT,
    status         session_status NOT NULL DEFAULT 'planned',
    failure_reason text           CHECK (length(failure_reason) <= 500),
    requested_at   timestamptz    NOT NULL DEFAULT now(),
    started_at     timestamptz,
    ended_at       timestamptz,
    CHECK ((status = 'failed') = (failure_reason IS NOT NULL)),
    CHECK (status NOT IN ('running', 'done') OR started_at IS NOT NULL),
    CHECK (status NOT IN ('done', 'failed') OR ended_at IS NOT NULL),
    CHECK (ended_at IS NULL OR started_at IS NULL OR ended_at >= started_at)
);
CREATE INDEX bot_session_meeting_idx ON bot_session (meeting_id);
CREATE UNIQUE INDEX bot_session_one_active_per_meeting ON bot_session (meeting_id) WHERE status IN ('planned', 'running');
CREATE UNIQUE INDEX bot_session_one_running ON bot_session ((true)) WHERE status = 'running';

CREATE TABLE transcript (
    id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    bot_session_id bigint      NOT NULL UNIQUE REFERENCES bot_session (id) ON DELETE CASCADE,
    content        text        NOT NULL,
    summary        text,
    language       text        NOT NULL DEFAULT 'fr' CHECK (language ~ '^[a-z]{2}$'),
    created_at     timestamptz NOT NULL DEFAULT now(),
    search         tsvector    GENERATED ALWAYS AS (to_tsvector('french', coalesce(summary, '') || ' ' || content)) STORED
);
CREATE INDEX transcript_search_idx ON transcript USING gin (search);
CREATE INDEX transcript_created_idx ON transcript (created_at);

COMMIT;
