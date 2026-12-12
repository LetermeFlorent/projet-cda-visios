const { Pool, types } = require('pg');

// Les identifiants sont des "bigint" en base. Par défaut, pg les rend en texte ("12").
// On lui demande de les rendre en nombre (12), plus simple à comparer dans le code.
const BIGINT = 20;
types.setTypeParser(BIGINT, Number);

// Un "pool" garde quelques connexions ouvertes vers PostgreSQL et les réutilise,
// au lieu d'ouvrir une connexion neuve à chaque requête (plus rapide).
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Lance une requête SQL et renvoie les lignes trouvées.
// Les valeurs passent à part ($1, $2...) : PostgreSQL ne les lit jamais comme du SQL,
// ce qui bloque l'injection SQL.
async function query(sql, values = []) {
  const result = await pool.query(sql, values);
  return result.rows;
}

// Lance plusieurs requêtes comme un seul bloc : soit tout est enregistré, soit rien.
// "work" reçoit une connexion à utiliser pour chaque requête du bloc.
async function transaction(work) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const answer = await work(client);
    await client.query('COMMIT');
    return answer;
  } catch (error) {
    // Une requête a échoué : on annule tout le bloc.
    await client.query('ROLLBACK');
    throw error;
  } finally {
    // On rend la connexion au pool, quoi qu'il arrive.
    client.release();
  }
}

module.exports = { pool, query, transaction };
