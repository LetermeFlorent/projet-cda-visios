BEGIN;

INSERT INTO app_user (email, display_name, password_hash, role) VALUES
    ('admin@example.test',  'Alice Martin', 'set-by-app-seed', 'admin'),
    ('trainer1@example.test', 'Bruno Petit', 'set-by-app-seed', 'trainer'),
    ('trainer2@example.test', 'Chloé Roux',  'set-by-app-seed', 'trainer');

INSERT INTO app_user (email, display_name, password_hash, role, active) VALUES
    ('former@example.test', 'David Noir', 'set-by-app-seed', 'trainer', false);

INSERT INTO team (name) VALUES ('BPJEPS Lyon'), ('BPJEPS Paris');

INSERT INTO channel (team_id, name)
SELECT t.id, c.name
FROM team t
CROSS JOIN (VALUES ('General'), ('Cours')) AS c (name);

INSERT INTO team_member (team_id, user_id)
SELECT t.id, u.id
FROM team t
JOIN app_user u ON (t.name, u.email) IN (
    ('BPJEPS Lyon',  'trainer1@example.test'),
    ('BPJEPS Paris', 'trainer2@example.test'),
    ('BPJEPS Lyon',  'former@example.test'));

INSERT INTO meeting (channel_id, title, starts_at, ends_at, created_by)
SELECT ch.id, m.title, m.starts_at, m.starts_at + interval '1 hour', u.id
FROM (VALUES
    ('BPJEPS Lyon',  'Cours',   'Anatomie - séance 1',   now() - interval '10 days', 'trainer1@example.test'),
    ('BPJEPS Lyon',  'General', 'Réunion pédagogique',  now() - interval '3 days',  'trainer1@example.test'),
    ('BPJEPS Lyon',  'Cours',   'Anatomie - séance 2',   now() + interval '2 days',  'trainer1@example.test'),
    ('BPJEPS Paris', 'Cours',   'Nutrition du sportif', now() - interval '5 days',  'trainer2@example.test'),
    ('BPJEPS Paris', 'General', 'Point de rentrée',     now() + interval '1 day',   'admin@example.test')
) AS m (team, channel, title, starts_at, author)
JOIN team t ON t.name = m.team
JOIN channel ch ON ch.team_id = t.id AND ch.name = m.channel
JOIN app_user u ON u.email = m.author;

INSERT INTO bot_session (meeting_id, requested_by, status, failure_reason, requested_at, started_at, ended_at)
SELECT mt.id, mt.created_by, s.status::session_status, s.reason,
       mt.starts_at - interval '1 hour',
       CASE WHEN s.status = 'done' THEN mt.starts_at END,
       CASE WHEN s.status IN ('done', 'failed') THEN mt.ends_at END
FROM (VALUES
    ('Anatomie - séance 1',  'done',    NULL),
    ('Réunion pédagogique', 'done',    NULL),
    ('Nutrition du sportif', 'failed', 'No free bot'),
    ('Anatomie - séance 2',  'planned', NULL)
) AS s (title, status, reason)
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
