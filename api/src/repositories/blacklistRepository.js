const { query } = require('../db');

// requêtes sur la liste noire

async function list() {
  return query(
    `SELECT b.user_id, u.display_name, u.email, b.added_at, a.display_name AS added_by_name
     FROM blocked_organizer b
     JOIN app_user u ON u.id = b.user_id
     JOIN app_user a ON a.id = b.added_by
     ORDER BY u.display_name`,
  );
}

async function add(userId, addedBy) {
  await query(
    'INSERT INTO blocked_organizer (user_id, added_by) VALUES ($1, $2) ON CONFLICT DO NOTHING',
    [userId, addedBy],
  );
}

async function remove(userId) {
  await query('DELETE FROM blocked_organizer WHERE user_id = $1', [userId]);
}

async function isBlocked(userId) {
  const rows = await query('SELECT 1 FROM blocked_organizer WHERE user_id = $1', [userId]);
  return rows.length > 0;
}

module.exports = { list, add, remove, isBlocked };
