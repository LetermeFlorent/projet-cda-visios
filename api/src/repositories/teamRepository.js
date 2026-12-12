const { query } = require('../db');

// Requêtes SQL sur les équipes (team), leurs canaux (channel) et leurs membres (team_member).

async function listAll() {
  return query('SELECT id, name, active FROM team ORDER BY name');
}

// Seulement les équipes dont l'utilisateur est membre.
async function listForUser(userId) {
  return query(
    `SELECT t.id, t.name, t.active
     FROM team t
     JOIN team_member tm ON tm.team_id = t.id
     WHERE tm.user_id = $1
     ORDER BY t.name`,
    [userId],
  );
}

async function create(name) {
  const rows = await query('INSERT INTO team (name) VALUES ($1) RETURNING id, name, active', [name]);
  return rows[0];
}

async function update(id, { name, active }) {
  const rows = await query(
    `UPDATE team SET name = coalesce($2, name), active = coalesce($3, active)
     WHERE id = $1
     RETURNING id, name, active`,
    [id, name, active],
  );
  return rows[0];
}

// Renvoie la ligne supprimée, ou rien si l'équipe n'existait pas.
async function remove(id) {
  const rows = await query('DELETE FROM team WHERE id = $1 RETURNING id', [id]);
  return rows[0];
}

async function listChannels(teamId) {
  return query('SELECT id, team_id, name FROM channel WHERE team_id = $1 ORDER BY name', [teamId]);
}

async function createChannel(teamId, name) {
  const rows = await query(
    'INSERT INTO channel (team_id, name) VALUES ($1, $2) RETURNING id, team_id, name',
    [teamId, name],
  );
  return rows[0];
}

async function removeChannel(id) {
  const rows = await query('DELETE FROM channel WHERE id = $1 RETURNING id', [id]);
  return rows[0];
}

async function listMembers(teamId) {
  return query(
    `SELECT u.id, u.email, u.display_name, u.role
     FROM team_member tm
     JOIN app_user u ON u.id = tm.user_id
     WHERE tm.team_id = $1
     ORDER BY u.display_name`,
    [teamId],
  );
}

async function addMember(teamId, userId) {
  await query('INSERT INTO team_member (team_id, user_id) VALUES ($1, $2)', [teamId, userId]);
}

async function removeMember(teamId, userId) {
  const rows = await query(
    'DELETE FROM team_member WHERE team_id = $1 AND user_id = $2 RETURNING team_id',
    [teamId, userId],
  );
  return rows[0];
}

module.exports = {
  listAll,
  listForUser,
  create,
  update,
  remove,
  listChannels,
  createChannel,
  removeChannel,
  listMembers,
  addMember,
  removeMember,
};
