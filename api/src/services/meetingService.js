const { HttpError } = require('../errors');
const { transaction } = require('../db');
const { checkMeetingDates } = require('../rules');
const meetingRepository = require('../repositories/meetingRepository');

// F5 F6 : réunions saisies par l'admin à la place de teams

async function list(user, filters) {
  return meetingRepository.list(user, filters);
}

// 404 si pas visible
async function get(user, id) {
  const meeting = await meetingRepository.findVisible(user, id);
  if (!meeting) throw new HttpError(404, 'Réunion introuvable.');
  return meeting;
}

async function create(user, { title, startsAt, endsAt, organizerId, guestIds }) {
  checkMeetingDates(startsAt, endsAt);
  const created = await transaction((client) =>
    meetingRepository.create(client, { title, startsAt, endsAt, organizerId, guestIds }),
  );
  return get(user, created.id);
}

async function update(user, id, { title, startsAt, endsAt, guestIds }) {
  await get(user, id);
  checkMeetingDates(startsAt, endsAt);
  await transaction((client) => meetingRepository.update(client, id, { title, startsAt, endsAt, guestIds }));
  return get(user, id);
}

async function remove(user, id) {
  await get(user, id);
  await meetingRepository.remove(id);
}

module.exports = { list, get, create, update, remove };
