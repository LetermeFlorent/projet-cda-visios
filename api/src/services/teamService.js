const { HttpError } = require('../errors');
const teamRepository = require('../repositories/teamRepository');

// F3 et F4 : équipes, canaux et membres. Les modifications sont réservées à l'admin
// (contrôlé dans la route) ; la lecture est ouverte, limitée à ses équipes pour un formateur.

// L'admin voit toutes les équipes, un formateur seulement les siennes (R7).
async function list(user) {
  if (user.role === 'admin') return teamRepository.listAll();
  return teamRepository.listForUser(user.id);
}

async function create(name) {
  return teamRepository.create(name);
}

async function update(id, changes) {
  const team = await teamRepository.update(id, changes);
  if (!team) throw new HttpError(404, 'Équipe introuvable.');
  return team;
}

// Une équipe qui a encore des canaux ne peut pas être supprimée : la base refuse (409).
async function remove(id) {
  const removed = await teamRepository.remove(id);
  if (!removed) throw new HttpError(404, 'Équipe introuvable.');
}

// Un formateur ne lit que les canaux de ses équipes.
async function listChannels(user, teamId) {
  const teams = await list(user);
  if (!teams.some((team) => team.id === teamId)) {
    throw new HttpError(404, 'Équipe introuvable.');
  }
  return teamRepository.listChannels(teamId);
}

async function createChannel(teamId, name) {
  return teamRepository.createChannel(teamId, name);
}

async function removeChannel(id) {
  const removed = await teamRepository.removeChannel(id);
  if (!removed) throw new HttpError(404, 'Canal introuvable.');
}

async function listMembers(teamId) {
  return teamRepository.listMembers(teamId);
}

async function addMember(teamId, userId) {
  await teamRepository.addMember(teamId, userId);
}

async function removeMember(teamId, userId) {
  const removed = await teamRepository.removeMember(teamId, userId);
  if (!removed) throw new HttpError(404, 'Membre introuvable dans cette équipe.');
}

module.exports = {
  list,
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
