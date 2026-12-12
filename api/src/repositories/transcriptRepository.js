const { query } = require('../db');
const { PAGE_SIZE, pageOffset } = require('../rules');
const { VISIBLE_TO_USER, visibilityValues } = require('./visibility');

// Requêtes SQL sur les textes des réunions (transcript).

// Le texte le plus récent d'une réunion.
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

// Reçoit la connexion d'une transaction (voir botService.finish).
async function create(client, sessionId, content, summary) {
  const result = await client.query(
    `INSERT INTO transcript (bot_session_id, content, summary)
     VALUES ($1, $2, $3)
     RETURNING id, content, summary, created_at`,
    [sessionId, content, summary],
  );
  return result.rows[0];
}

// Recherche plein texte (F10). La colonne "search" est calculée par la base à partir
// du résumé et du texte, avec le dictionnaire français : "examen" trouve aussi "examens".
// ts_rank classe les résultats du plus pertinent au moins pertinent.
async function search(user, words, page) {
  return query(
    `SELECT m.id AS meeting_id, m.title, m.starts_at, t.name AS team_name, tr.summary,
            ts_headline('french', tr.content, plainto_tsquery('french', $3), 'StartSel=*, StopSel=*') AS extract
     FROM transcript tr
     JOIN bot_session s ON s.id = tr.bot_session_id
     JOIN meeting m ON m.id = s.meeting_id
     JOIN channel c ON c.id = m.channel_id
     JOIN team t ON t.id = c.team_id
     WHERE ${VISIBLE_TO_USER}
       AND tr.search @@ plainto_tsquery('french', $3)
     ORDER BY ts_rank(tr.search, plainto_tsquery('french', $3)) DESC
     LIMIT $4 OFFSET $5`,
    [...visibilityValues(user), words, PAGE_SIZE, pageOffset(page)],
  );
}

// R9 : supprime les textes plus vieux que "days" jours. Renvoie le nombre supprimé.
async function deleteOlderThan(days) {
  const rows = await query(
    `DELETE FROM transcript WHERE created_at < now() - make_interval(days => $1) RETURNING id`,
    [days],
  );
  return rows.length;
}

module.exports = { findLatestForMeeting, create, search, deleteOlderThan };
