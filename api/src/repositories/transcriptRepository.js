const { query } = require('../db');
const { PAGE_SIZE, pageOffset } = require('../rules');
const { VISIBLE_TO_USER, visibilityValues } = require('./visibility');

// requêtes sur les fichiers des réunions

async function findLatestForMeeting(meetingId) {
  const rows = await query(
    `SELECT t.id, t.content, t.summary, t.language, t.created_at
     FROM transcript t
     JOIN bot_session s ON s.id = t.bot_session_id
     WHERE s.meeting_id = $1
     ORDER BY t.created_at DESC
     LIMIT 1`,
    [meetingId],
  );
  return rows[0];
}

// dans la transaction de finish
async function create(client, sessionId, content, summary) {
  const result = await client.query(
    `INSERT INTO transcript (bot_session_id, content, summary)
     VALUES ($1, $2, $3)
     RETURNING id, content, summary, created_at`,
    [sessionId, content, summary],
  );
  return result.rows[0];
}

// "mes fichiers" sans les cachés ni le texte complet
async function listForUser(user, page) {
  return query(
    `SELECT t.id, t.created_at, m.id AS meeting_id, m.title, m.starts_at,
            (t.content IS NOT NULL) AS has_text, (t.summary IS NOT NULL) AS has_summary
     FROM transcript t
     JOIN bot_session s ON s.id = t.bot_session_id
     JOIN meeting m ON m.id = s.meeting_id
     WHERE ${VISIBLE_TO_USER}
       AND NOT EXISTS (SELECT 1 FROM hidden_file h WHERE h.transcript_id = t.id AND h.user_id = $2)
     ORDER BY t.created_at DESC
     LIMIT $3 OFFSET $4`,
    [...visibilityValues(user), PAGE_SIZE, pageOffset(page)],
  );
}

// seulement si la réunion est visible
async function findVisible(user, id) {
  const rows = await query(
    `SELECT t.id, t.content, t.summary, t.created_at, m.title
     FROM transcript t
     JOIN bot_session s ON s.id = t.bot_session_id
     JOIN meeting m ON m.id = s.meeting_id
     WHERE ${VISIBLE_TO_USER} AND t.id = $3`,
    [...visibilityValues(user), id],
  );
  return rows[0];
}

async function hide(userId, transcriptId) {
  await query(
    'INSERT INTO hidden_file (user_id, transcript_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
    [userId, transcriptId],
  );
}

// R9 : supprime les vieux fichiers
async function deleteOlderThan(days) {
  const rows = await query(
    `DELETE FROM transcript WHERE created_at < now() - make_interval(days => $1) RETURNING id`,
    [days],
  );
  return rows.length;
}

module.exports = { findLatestForMeeting, create, listForUser, findVisible, hide, deleteOlderThan };
