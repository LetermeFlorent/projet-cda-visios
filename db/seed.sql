BEGIN;

INSERT INTO app_user (email, display_name, password_hash, role) VALUES
    ('admin@example.test', 'Alice Martin', 'set-by-app-seed', 'admin'),
    ('user1@example.test', 'Bruno Petit',  'set-by-app-seed', 'user'),
    ('user2@example.test', 'Chloé Roux',   'set-by-app-seed', 'user'),
    ('former@example.test', 'David Noir',  'set-by-app-seed', 'blocked');

INSERT INTO meeting (title, starts_at, ends_at, organizer_id)
SELECT m.title, m.starts_at, m.starts_at + interval '1 hour', u.id
FROM (VALUES
    ('Anatomie - séance 1',   now() - interval '10 days',  'user1@example.test'),
    ('Réunion pédagogique',  now() - interval '3 days',   'user1@example.test'),
    ('Nutrition du sportif', now() - interval '5 days',   'user2@example.test'),
    ('Point équipe SI',      now() - interval '20 minutes', 'admin@example.test'),
    ('Anatomie - séance 2',   now() + interval '2 days',   'user1@example.test'),
    ('Point de rentrée',     now() + interval '1 day',    'admin@example.test')
) AS m (title, starts_at, organizer)
JOIN app_user u ON u.email = m.organizer;

INSERT INTO meeting_guest (meeting_id, user_id)
SELECT mt.id, u.id
FROM (VALUES
    ('Réunion pédagogique',  'user2@example.test'),
    ('Point équipe SI',      'user1@example.test'),
    ('Point de rentrée',     'user1@example.test'),
    ('Point de rentrée',     'user2@example.test')
) AS g (title, email)
JOIN meeting mt ON mt.title = g.title
JOIN app_user u ON u.email = g.email;

INSERT INTO bot_session (meeting_id, requested_by, want_summary, status, failure_reason, requested_at, started_at, ended_at)
SELECT mt.id, mt.organizer_id, s.summary, s.status::session_status, s.reason,
       mt.starts_at - interval '1 hour',
       CASE WHEN s.status = 'done' THEN mt.starts_at END,
       CASE WHEN s.status IN ('done', 'failed') THEN mt.ends_at END
FROM (VALUES
    ('Anatomie - séance 1',   true,  'done',    NULL),
    ('Réunion pédagogique',  true,  'done',    NULL),
    ('Nutrition du sportif', false, 'failed', 'Aucun bot libre.'),
    ('Anatomie - séance 2',   true,  'planned', NULL)
) AS s (title, summary, status, reason)
JOIN meeting mt ON mt.title = s.title;

INSERT INTO transcript (bot_session_id, content, summary)
SELECT bs.id, x.content, x.summary
FROM (VALUES
    ('Anatomie - séance 1',
     'Intervenant : Bonjour à tous. Aujourd''hui nous voyons les muscles du membre inférieur, le quadriceps et les ischio-jambiers.',
     'Séance sur les muscles du membre inférieur : quadriceps et ischio-jambiers.'),
    ('Réunion pédagogique',
     'Intervenant : Le planning des examens est validé. Les dossiers sont à rendre le 15 mars.',
     'Planning des examens validé ; dossiers à rendre le 15 mars.')
) AS x (title, content, summary)
JOIN meeting mt ON mt.title = x.title
JOIN bot_session bs ON bs.meeting_id = mt.id AND bs.status = 'done';

COMMIT;
