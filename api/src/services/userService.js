const argon2 = require('argon2');
const { HttpError } = require('../errors');
const userRepository = require('../repositories/userRepository');

// F2 : gestion des utilisateurs, réservée à l'admin (contrôlé dans la route).

async function list(page) {
  return userRepository.list(page);
}

// Le mot de passe n'est jamais enregistré tel quel : on garde seulement son hash Argon2id,
// une empreinte impossible à inverser. Au login, argon2.verify compare les empreintes.
async function create({ email, displayName, password, role }) {
  const passwordHash = await argon2.hash(password, { type: argon2.argon2id });
  return userRepository.create({ email, displayName, passwordHash, role });
}

async function update(id, changes) {
  const user = await userRepository.update(id, changes);
  if (!user) throw new HttpError(404, 'Utilisateur introuvable.');
  return user;
}

module.exports = { list, create, update };
