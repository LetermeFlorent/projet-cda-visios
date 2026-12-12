const { query } = require('../db');
const { PAGE_SIZE, pageOffset } = require('../rules');
const { VISIBLE_TO_USER, visibilityValues } = require('./visibility');

// Requêtes SQL sur les réunions (meeting).
// Toutes les lectures passent par VISIBLE_TO_USER (règle R7).

const MEETING_COLUMNS = `
  m.id, m.title, m.starts_at, m.ends_at, m.created_by,
  c.id AS channel_id, c.name AS channel_name,
  t.id AS team_id, t.name AS team_name`;

const MEETING_TABLES = `
  meeting m
  JOIN channel c ON c.id = m.channel_id
  JOIN team t ON t.id = c.team_id`;

// Chaque filtre est facultatif : "$3 IS NULL OR ..." veut dire "pas de filtre si vide".
// "when" choisit le moment : "now" (en cours), "upcoming" (à venir),
// "past" (terminées depuis moins de 30 jours).
async function list(user, { teamId, channelId, from, to, when, page }) {
  return query(
    `SELECT ${MEETING_COLUMNS}
     FROM ${MEETING_TABLES}
     WHERE ${VISIBLE_TO_USER}
       AND ($3::bigint IS NULL OR t.id = $3)
       AND ($4::bigint IS NULL OR c.id = $4)
       AND ($5::timestamptz IS NULL OR m.starts_at >= $5)
       AND ($6::timestamptz IS NULL OR m.starts_at < $6)
       AND ($7::text IS NULL
         OR ($7 = 'now' AND m.starts_at <= now() AND m.ends_at > now())
         OR ($7 = 'upcoming' AND m.starts_at > now())
         OR ($7 = 'past' AND m.ends_at <= now() AND m.ends_at > now() - interval '30 days'))
     ORDER BY m.starts_at DESC
     LIMIT $8 OFFSET $9`,
    [...visibilityValues(user), teamId, channelId, from, to, when, PAGE_SIZE, pageOffset(page)],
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

// Vérifie que le canal existe et que l'utilisateur a le droit d'y créer une réunion.
async function findVisibleChannel(user, channelId) {
  const rows = await query(
    `SELECT c.id FROM channel c WHERE ${VISIBLE_TO_USER} AND c.id = $3`,
    [...visibilityValues(user), channelId],
  );
  return rows[0];
}

async function create({ channelId, title, startsAt, endsAt, createdBy }) {
  const rows = await query(
    `INSERT INTO meeting (channel_id, title, starts_at, ends_at, created_by)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
    [channelId, title, startsAt, endsAt, createdBy],
  );
  return rows[0];
}

async function update(id, { title, startsAt, endsAt }) {
  await query(
    'UPDATE meeting SET title = $2, starts_at = $3, ends_at = $4 WHERE id = $1',
    [id, title, startsAt, endsAt],
  );
}

async function remove(id) {
  await query('DELETE FROM meeting WHERE id = $1', [id]);
}

module.exports = { list, findVisible, findVisibleChannel, create, update, remove };
