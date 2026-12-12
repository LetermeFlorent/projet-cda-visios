const argon2 = require('argon2');
const { pool } = require('../src/db');
const userRepository = require('../src/repositories/userRepository');

// Pour les essais seulement : db/seed.sql crée des utilisateurs sans vrai mot de passe.
// Ce script donne à tous le mot de passe de SEED_PASSWORD (fichier .env), hashé avec Argon2id.
async function main() {
  const password = process.env.SEED_PASSWORD;
  if (!password) throw new Error('Variable SEED_PASSWORD manquante dans le fichier .env');
  const passwordHash = await argon2.hash(password, { type: argon2.argon2id });
  const users = await userRepository.listAllIds();
  for (const user of users) {
    await userRepository.setPassword(user.id, passwordHash);
  }
  console.log(`${users.length} mot(s) de passe mis à jour`);
  await pool.end();
}

main();
