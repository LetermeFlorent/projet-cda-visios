const { query } = require('../db');
const { PAGE_SIZE, pageOffset } = require('../rules');
const { VISIBLE_TO_USER, visibilityValues } = require('./visibility');

// requêtes sur les réunions, toujours filtrées par R7

const MEETING_COLUMNS = `
  m.id, m.title, m.starts_at, m.ends_at, m.organizer_id,
  o.display_name AS organizer_name,
  (b.user_id IS NOT NULL) AS organizer_blocked,
  (SELECT coalesce(json_agg(json_build_object('id', u.id, 'name', u.display_name) ORDER BY u.display_name), '[]')
     FROM meeting_guest g JOIN app_user u ON u.id = g.user_id
     WHERE g.meeting_id = m.id) AS guests,
  s.id AS session_id, s.status AS bot_status, s.want_transcript, s.want_summary,
  s.failure_reason, s.requested_by`;

const MEETING_TABLES = `
  meeting m
  JOIN app_user o ON o.id = m.organizer_id
  LEFT JOIN blocked_organizer b ON b.user_id = m.organizer_id
  LEFT JOIN LATERAL (
    SELECT id, status, want_transcript, want_summary, failure_reason, requested_by
    FROM bot_session WHERE meeting_id = m.id
    ORDER BY requested_at DESC LIMIT 1
  ) s ON true`;

// when : now, upcoming ou past (30 jours)
async function list(user, { from, to, when, page }) {
  return query(
    `SELECT ${MEETING_COLUMNS}
     FROM ${MEETING_TABLES}
     WHERE ${VISIBLE_TO_USER}
       AND ($3::timestamptz IS NULL OR m.starts_at >= $3)
       AND ($4::timestamptz IS NULL OR m.starts_at < $4)
       AND ($5::text IS NULL
         OR ($5 = 'now' AND m.starts_at <= now() AND m.ends_at > now())
         OR ($5 = 'upcoming' AND m.starts_at > now())
         OR ($5 = 'past' AND m.ends_at <= now() AND m.ends_at > now() - interval '30 days'))
     ORDER BY CASE WHEN $5 = 'upcoming' THEN m.starts_at END ASC, m.starts_at DESC
     LIMIT $6 OFFSET $7`,
    [...visibilityValues(user), from, to, when, PAGE_SIZE, pageOffset(page)],
  );
}

async function findVisible(user, id) {
  const rows = await query(
    `SELECT ${MEETING_COLUMNS}
     FROM ${MEETING_TABLES}
     WHERE ${VISIBLE_TO_USER} AND m.id = $3`,
    [...visibilityValues(user), id],
  );
  return rows[0];
}

// réunion et invités dans la même transaction
async function create(client, { title, startsAt, endsAt, organizerId, guestIds }) {
  const result = await client.query(
    `INSERT INTO meeting (title, starts_at, ends_at, organizer_id)
     VALUES ($1, $2, $3, $4)
     RETURNING id`,
    [title, startsAt, endsAt, organizerId],
  );
  const id = result.rows[0].id;
  await saveGuests(client, id, guestIds);
  return { id };
}

async function update(client, id, { title, startsAt, endsAt, guestIds }) {
  await client.query(
    'UPDATE meeting SET title = $2, starts_at = $3, ends_at = $4 WHERE id = $1',
    [id, title, startsAt, endsAt],
  );
  await client.query('DELETE FROM meeting_guest WHERE meeting_id = $1', [id]);
  await saveGuests(client, id, guestIds);
}

// un seul insert pour tous les invités
async function saveGuests(client, meetingId, guestIds) {
  await client.query(
    `INSERT INTO meeting_guest (meeting_id, user_id)
     SELECT $1, unnest($2::bigint[])
     ON CONFLICT DO NOTHING`,
    [meetingId, guestIds],
  );
}

async function remove(id) {
  await query('DELETE FROM meeting WHERE id = $1', [id]);
}

module.exports = { list, findVisible, create, update, remove };
