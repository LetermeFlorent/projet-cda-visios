const { HttpError } = require('../errors');
const blacklistRepository = require('../repositories/blacklistRepository');
const userRepository = require('../repositories/userRepository');

// liste noire R12

async function list() {
  return blacklistRepository.list();
}

async function add(admin, userId) {
  const user = await userRepository.findById(userId);
  if (!user) throw new HttpError(404, 'Utilisateur introuvable.');
  await blacklistRepository.add(userId, admin.id);
}

async function remove(userId) {
  await blacklistRepository.remove(userId);
}

module.exports = { list, add, remove };
