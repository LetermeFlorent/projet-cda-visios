const argon2 = require('argon2');
const { HttpError } = require('../errors');
const { checkNotOwnRole } = require('../rules');
const userRepository = require('../repositories/userRepository');

// F2 gestion des accès (admin seulement)

async function list(page) {
  return userRepository.list(page);
}

async function listChoices() {
  return userRepository.listChoices();
}

// on garde que le hash argon2id du mot de passe
async function create({ email, displayName, password, role }) {
  const passwordHash = await argon2.hash(password, { type: argon2.argon2id });
  return userRepository.create({ email, displayName, passwordHash, role });
}

async function update(admin, id, changes) {
  if (changes.role) checkNotOwnRole(admin, id);
  const user = await userRepository.update(id, changes);
  if (!user) throw new HttpError(404, 'Utilisateur introuvable.');
  return user;
}

module.exports = { list, listChoices, create, update };
