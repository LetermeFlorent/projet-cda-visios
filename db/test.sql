\set ON_ERROR_STOP on

DO $$
DECLARE
    m_id bigint;
    u_id bigint;
BEGIN
    SELECT id INTO u_id FROM app_user WHERE email = 'admin@example.test';
    SELECT id INTO m_id FROM meeting WHERE title = 'Point de rentrée';

    BEGIN
        INSERT INTO app_user (email, display_name, password_hash) VALUES ('ADMIN@example.test', 'X', 'h');
        RAISE EXCEPTION 'R10 failed: duplicate email accepted';
    EXCEPTION WHEN unique_violation THEN RAISE NOTICE 'R10 ok';
    END;

    BEGIN
        INSERT INTO meeting (channel_id, title, starts_at, ends_at, created_by)
        SELECT channel_id, 'bad', now(), now() - interval '1 minute', u_id FROM meeting WHERE id = m_id;
        RAISE EXCEPTION 'R1 failed: meeting ending before start accepted';
    EXCEPTION WHEN check_violation THEN RAISE NOTICE 'R1 ok';
    END;

    INSERT INTO bot_session (meeting_id, requested_by) VALUES (m_id, u_id);
    BEGIN
        INSERT INTO bot_session (meeting_id, requested_by) VALUES (m_id, u_id);
        RAISE EXCEPTION 'R3 failed: two active sessions for one meeting';
    EXCEPTION WHEN unique_violation THEN RAISE NOTICE 'R3 ok';
    END;

    UPDATE bot_session SET status = 'running', started_at = now() WHERE meeting_id = m_id;
    BEGIN
        UPDATE bot_session SET status = 'running', started_at = now()
        WHERE meeting_id = (SELECT id FROM meeting WHERE title = 'Anatomie - séance 2');
        RAISE EXCEPTION 'R4 failed: two running sessions';
    EXCEPTION WHEN unique_violation THEN RAISE NOTICE 'R4 ok';
    END;

    BEGIN
        UPDATE bot_session SET status = 'failed', ended_at = now() WHERE meeting_id = m_id;
        RAISE EXCEPTION 'failed without reason accepted';
    EXCEPTION WHEN check_violation THEN RAISE NOTICE 'failure reason ok';
    END;
END $$;

SELECT m.title, count(*) AS hits
FROM transcript t
JOIN bot_session bs ON bs.id = t.bot_session_id
JOIN meeting m ON m.id = bs.meeting_id
WHERE t.search @@ websearch_to_tsquery('french', 'examens')
GROUP BY m.title;
