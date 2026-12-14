BEGIN;

CREATE TYPE user_role AS ENUM ('admin', 'user', 'blocked');
CREATE TYPE session_status AS ENUM ('planned', 'running', 'done', 'failed');

CREATE TABLE app_user (
    id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email         text        NOT NULL CHECK (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' AND length(email) <= 254),
    display_name  text        NOT NULL CHECK (length(display_name) BETWEEN 1 AND 100),
    password_hash text        NOT NULL,
    role          user_role   NOT NULL DEFAULT 'user',
    created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX app_user_email_key ON app_user (lower(email));

CREATE TABLE meeting (
    id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title        text        NOT NULL CHECK (length(title) BETWEEN 1 AND 200),
    starts_at    timestamptz NOT NULL,
    ends_at      timestamptz NOT NULL,
    organizer_id bigint      NOT NULL REFERENCES app_user (id) ON DELETE RESTRICT,
    created_at   timestamptz NOT NULL DEFAULT now(),
    CHECK (ends_at > starts_at)
);
CREATE INDEX meeting_start_idx ON meeting (starts_at);
CREATE INDEX meeting_organizer_idx ON meeting (organizer_id);

CREATE TABLE meeting_guest (
    meeting_id bigint NOT NULL REFERENCES meeting (id) ON DELETE CASCADE,
    user_id    bigint NOT NULL REFERENCES app_user (id) ON DELETE CASCADE,
    PRIMARY KEY (meeting_id, user_id)
);
CREATE INDEX meeting_guest_user_idx ON meeting_guest (user_id);

CREATE TABLE blocked_organizer (
    user_id  bigint      PRIMARY KEY REFERENCES app_user (id) ON DELETE CASCADE,
    added_by bigint      NOT NULL REFERENCES app_user (id) ON DELETE RESTRICT,
    added_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE bot_session (
    id              bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    meeting_id      bigint         NOT NULL REFERENCES meeting (id) ON DELETE CASCADE,
    requested_by    bigint         NOT NULL REFERENCES app_user (id) ON DELETE RESTRICT,
    want_transcript boolean        NOT NULL DEFAULT true,
    want_summary    boolean        NOT NULL DEFAULT true,
    status          session_status NOT NULL DEFAULT 'planned',
    failure_reason  text           CHECK (length(failure_reason) <= 500),
    requested_at    timestamptz    NOT NULL DEFAULT now(),
    started_at      timestamptz,
    ended_at        timestamptz,
    CHECK (want_transcript OR want_summary),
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
    content        text,
    summary        text,
    language       text        NOT NULL DEFAULT 'fr' CHECK (language ~ '^[a-z]{2}$'),
    created_at     timestamptz NOT NULL DEFAULT now(),
    CHECK (content IS NOT NULL OR summary IS NOT NULL)
);
CREATE INDEX transcript_created_idx ON transcript (created_at);

CREATE TABLE hidden_file (
    user_id       bigint      NOT NULL REFERENCES app_user (id) ON DELETE CASCADE,
    transcript_id bigint      NOT NULL REFERENCES transcript (id) ON DELETE CASCADE,
    hidden_at     timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, transcript_id)
);

COMMIT;
