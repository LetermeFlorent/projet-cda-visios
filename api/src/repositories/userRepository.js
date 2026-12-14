const { query } = require('../db');
const { PAGE_SIZE, pageOffset } = require('../rules');

// requêtes sur app_user

const PUBLIC_COLUMNS = 'id, email, display_name, role, created_at';

async function findById(id) {
  const rows = await query(`SELECT ${PUBLIC_COLUMNS} FROM app_user WHERE id = $1`, [id]);
  return rows[0];
}

// email sans majuscules (R10)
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

// champ null = valeur gardée
async function update(id, { displayName, role }) {
  const rows = await query(
    `UPDATE app_user
     SET display_name = coalesce($2, display_name),
         role = coalesce($3, role)
     WHERE id = $1
     RETURNING ${PUBLIC_COLUMNS}`,
    [id, displayName, role],
  );
  return rows[0];
}

// liste courte sans les comptes bloqués
async function listChoices() {
  return query(`SELECT id, display_name FROM app_user WHERE role <> 'blocked' ORDER BY display_name`);
}

async function setPassword(id, passwordHash) {
  await query('UPDATE app_user SET password_hash = $2 WHERE id = $1', [id, passwordHash]);
}

async function listAllIds() {
  return query('SELECT id FROM app_user');
}

module.exports = { findById, findByEmailForLogin, list, create, update, listChoices, setPassword, listAllIds };
