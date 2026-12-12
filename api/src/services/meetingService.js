const { HttpError } = require('../errors');
const { checkMeetingDates, checkCanEditMeeting } = require('../rules');
const meetingRepository = require('../repositories/meetingRepository');

// F5 et F6 : les réunions. Chaque lecture passe par la règle de visibilité R7.

async function list(user, filters) {
  return meetingRepository.list(user, filters);
}

// Renvoie la réunion, ou une erreur 404 si elle n'existe pas ou n'est pas visible.
// Les autres services l'appellent avant d'agir sur une réunion.
async function get(user, id) {
  const meeting = await meetingRepository.findVisible(user, id);
  if (!meeting) throw new HttpError(404, 'Réunion introuvable.');
  return meeting;
}

async function create(user, { channelId, title, startsAt, endsAt }) {
  const channel = await meetingRepository.findVisibleChannel(user, channelId);
  if (!channel) throw new HttpError(404, 'Canal introuvable.');
  checkMeetingDates(startsAt, endsAt);
  const created = await meetingRepository.create({ channelId, title, startsAt, endsAt, createdBy: user.id });
  return get(user, created.id);
}

async function update(user, id, { title, startsAt, endsAt }) {
  const meeting = await get(user, id);
  checkCanEditMeeting(user, meeting);
  checkMeetingDates(startsAt, endsAt);
  await meetingRepository.update(id, { title, startsAt, endsAt });
  return get(user, id);
}

async function remove(user, id) {
  const meeting = await get(user, id);
  checkCanEditMeeting(user, meeting);
  await meetingRepository.remove(id);
}

module.exports = { list, get, create, update, remove };
