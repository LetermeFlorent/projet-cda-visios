const { query } = require('../db');

// Requêtes SQL sur les passages du bot (bot_session).
// R3 (un seul bot actif par réunion) et R4 (un seul bot en cours sur le serveur)
// sont tenues par deux index uniques de la base : si on les viole, PostgreSQL refuse.

const SESSION_COLUMNS = 'id, meeting_id, requested_by, status, failure_reason, requested_at, started_at, ended_at';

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

async function create(meetingId, userId) {
  const rows = await query(
    `INSERT INTO bot_session (meeting_id, requested_by) VALUES ($1, $2) RETURNING ${SESSION_COLUMNS}`,
    [meetingId, userId],
  );
  return rows[0];
}

// Sessions prévues dont la réunion a commencé : le bot doit y aller maintenant.
async function listDue() {
  return query(
    `SELECT s.id, s.meeting_id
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

// Reçoit la connexion d'une transaction : appelé en même temps que l'ajout du texte.
async function markDone(client, id) {
  await client.query(`UPDATE bot_session SET status = 'done', ended_at = now() WHERE id = $1`, [id]);
}

module.exports = { listForMeeting, findById, create, listDue, markRunning, markFailed, markDone };
