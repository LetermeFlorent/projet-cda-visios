const { query } = require('../db');
const { PAGE_SIZE, pageOffset } = require('../rules');

// Toutes les requêtes SQL sur la table app_user (les utilisateurs).
// Le hash du mot de passe ne sort de la base que dans findByEmailForLogin.

const PUBLIC_COLUMNS = 'id, email, display_name, role, active, created_at';

async function findById(id) {
  const rows = await query(`SELECT ${PUBLIC_COLUMNS} FROM app_user WHERE id = $1`, [id]);
  return rows[0];
}

// lower() des deux côtés : "Alice@X.fr" et "alice@x.fr" sont la même adresse (R10).
async function findByEmailForLogin(email) {
  const rows = await query(
    `SELECT ${PUBLIC_COLUMNS}, password_hash FROM app_user WHERE lower(email) = lower($1)`,
    [email],
  );
  return rows[0];
}

async function list(page) {
  return query(
    `SELECT ${PUBLIC_COLUMNS} FROM app_user ORDER BY display_name LIMIT $1 OFFSET $2`,
    [PAGE_SIZE, pageOffset(page)],
  );
}

async function create({ email, displayName, passwordHash, role }) {
  const rows = await query(
    `INSERT INTO app_user (email, display_name, password_hash, role)
     VALUES ($1, $2, $3, $4)
     RETURNING ${PUBLIC_COLUMNS}`,
    [email, displayName, passwordHash, role],
  );
  return rows[0];
}

// coalesce(nouvelle valeur, ancienne valeur) : un champ non envoyé (null) garde sa valeur.
async function update(id, { displayName, role, active }) {
  const rows = await query(
    `UPDATE app_user
     SET display_name = coalesce($2, display_name),
         role = coalesce($3, role),
         active = coalesce($4, active)
     WHERE id = $1
     RETURNING ${PUBLIC_COLUMNS}`,
    [id, displayName, role, active],
  );
  return rows[0];
}

async function setPassword(id, passwordHash) {
  await query('UPDATE app_user SET password_hash = $2 WHERE id = $1', [id, passwordHash]);
}

async function listAllIds() {
  return query('SELECT id FROM app_user');
}

module.exports = { findById, findByEmailForLogin, list, create, update, setPassword, listAllIds };
