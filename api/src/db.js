const { Pool, types } = require('pg');

// les bigint reviennent en nombre et pas en texte
const BIGINT = 20;
types.setTypeParser(BIGINT, Number);

// pool de connexions réutilisées
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// valeurs passées à part contre l'injection sql
async function query(sql, values = []) {
  const result = await pool.query(sql, values);
  return result.rows;
}

// transaction : tout ou rien
async function transaction(work) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const answer = await work(client);
    await client.query('COMMIT');
    return answer;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

module.exports = { pool, query, transaction };
