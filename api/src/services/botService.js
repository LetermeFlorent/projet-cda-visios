const { HttpError, UNIQUE_VIOLATION } = require('../errors');
const { transaction } = require('../db');
const { checkMeetingNotEnded, checkSessionStatus } = require('../rules');
const meetingService = require('./meetingService');
const botSessionRepository = require('../repositories/botSessionRepository');
const transcriptRepository = require('../repositories/transcriptRepository');

// F7, F8, F9 : envoyer le bot dans une réunion et suivre son passage.
// Le vrai bot Teams est hors projet : le script scripts/fake-bot.js joue son rôle.

// F7 : un utilisateur envoie le bot. La session commence à l'état "planned".
async function send(user, meetingId) {
  const meeting = await meetingService.get(user, meetingId);
  checkMeetingNotEnded(meeting);
  try {
    return await botSessionRepository.create(meetingId, user.id);
  } catch (error) {
    // R3 : la base refuse une deuxième session active pour la même réunion.
    if (error.code === UNIQUE_VIOLATION) {
      throw new HttpError(409, 'Un bot est déjà prévu pour cette réunion.');
    }
    throw error;
  }
}

// F8 : l'historique des passages du bot pour une réunion visible.
async function listForMeeting(user, meetingId) {
  await meetingService.get(user, meetingId);
  return botSessionRepository.listForMeeting(meetingId);
}

// Utilisé par le faux bot : les sessions à démarrer maintenant.
async function listDue() {
  return botSessionRepository.listDue();
}

async function findSession(id) {
  const session = await botSessionRepository.findById(id);
  if (!session) throw new HttpError(404, 'Session introuvable.');
  return session;
}

// Le bot démarre : planned -> running (R5).
async function start(id) {
  const session = await findSession(id);
  checkSessionStatus(session, 'planned');
  try {
    return await botSessionRepository.markRunning(id);
  } catch (error) {
    // R4 : un autre bot tourne déjà, la base refuse. La session passe en échec.
    if (error.code === UNIQUE_VIOLATION) {
      await botSessionRepository.markFailed(id, 'Aucun bot libre.');
      throw new HttpError(409, 'Aucun bot libre : un autre enregistrement est en cours.');
    }
    throw error;
  }
}

// Le bot a fini : il envoie le texte, la session passe à "done" (R5, R6).
// Les deux écritures sont dans une transaction : jamais de session "done" sans texte.
async function finish(id, content, summary) {
  const session = await findSession(id);
  checkSessionStatus(session, 'running');
  return transaction(async (client) => {
    const transcript = await transcriptRepository.create(client, id, content, summary);
    await botSessionRepository.markDone(client, id);
    return transcript;
  });
}

// F9 : le dernier texte d'une réunion visible.
async function readTranscript(user, meetingId) {
  await meetingService.get(user, meetingId);
  const transcript = await transcriptRepository.findLatestForMeeting(meetingId);
  if (!transcript) throw new HttpError(404, 'Pas encore de texte pour cette réunion.');
  return transcript;
}

module.exports = { send, listForMeeting, listDue, start, finish, readTranscript };
