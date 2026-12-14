const { query } = require('../db');

// requêtes sur les passages du bot, R3 et R4 tenues par la base

const SESSION_COLUMNS = `id, meeting_id, requested_by, want_transcript, want_summary,
  status, failure_reason, requested_at, started_at, ended_at`;

async function listForMeeting(meetingId) {
  return query(
    `SELECT ${SESSION_COLUMNS} FROM bot_session WHERE meeting_id = $1 ORDER BY requested_at DESC`,
    [meetingId],
  );
}

async function findById(id) {
  const rows = await query(`SELECT ${SESSION_COLUMNS} FROM bot_session WHERE id = $1`, [id]);
  return rows[0];
}

async function create(meetingId, userId, { transcript, summary }) {
  const rows = await query(
    `INSERT INTO bot_session (meeting_id, requested_by, want_transcript, want_summary)
     VALUES ($1, $2, $3, $4)
     RETURNING ${SESSION_COLUMNS}`,
    [meetingId, userId, transcript, summary],
  );
  return rows[0];
}

// annuler seulement si encore planned
async function deletePlanned(meetingId) {
  const rows = await query(
    `DELETE FROM bot_session WHERE meeting_id = $1 AND status = 'planned' RETURNING id`,
    [meetingId],
  );
  return rows.length;
}

// sessions à lancer maintenant
async function listDue() {
  return query(
    `SELECT s.id, s.meeting_id, s.want_transcript, s.want_summary
     FROM bot_session s
     JOIN meeting m ON m.id = s.meeting_id
     WHERE s.status = 'planned' AND m.starts_at <= now()
     ORDER BY m.starts_at`,
  );
}

async function markRunning(id) {
  const rows = await query(
    `UPDATE bot_session SET status = 'running', started_at = now()
     WHERE id = $1
     RETURNING ${SESSION_COLUMNS}`,
    [id],
  );
  return rows[0];
}

async function markFailed(id, reason) {
  const rows = await query(
    `UPDATE bot_session SET status = 'failed', failure_reason = $2, ended_at = now()
     WHERE id = $1
     RETURNING ${SESSION_COLUMNS}`,
    [id, reason],
  );
  return rows[0];
}

// appelé dans la transaction de finish
async function markDone(client, id) {
  await client.query(`UPDATE bot_session SET status = 'done', ended_at = now() WHERE id = $1`, [id]);
}

module.exports = { listForMeeting, findById, create, deletePlanned, listDue, markRunning, markFailed, markDone };
