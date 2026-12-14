const { HttpError, UNIQUE_VIOLATION } = require('../errors');
const { transaction } = require('../db');
const { checkMeetingNotEnded, checkSessionStatus, checkWantsSomething, checkOrganizerNotBlocked } = require('../rules');
const meetingService = require('./meetingService');
const botSessionRepository = require('../repositories/botSessionRepository');
const transcriptRepository = require('../repositories/transcriptRepository');

// F7 F8 F9 : le bot. le vrai est payant donc fake-bot.js le simule

// F7 : envoi du bot
async function send(user, meetingId, choice) {
  const meeting = await meetingService.get(user, meetingId);
  checkMeetingNotEnded(meeting);
  checkOrganizerNotBlocked(meeting);
  checkWantsSomething(choice.transcript, choice.summary);
  try {
    return await botSessionRepository.create(meetingId, user.id, choice);
  } catch (error) {
    // R3 refusé par la base
    if (error.code === UNIQUE_VIOLATION) {
      throw new HttpError(409, 'Un bot est déjà prévu pour cette réunion.');
    }
    throw error;
  }
}

async function cancel(user, meetingId) {
  await meetingService.get(user, meetingId);
  const deleted = await botSessionRepository.deletePlanned(meetingId);
  if (deleted === 0) throw new HttpError(409, "Rien à annuler : le bot n'est pas prévu ou il est déjà parti.");
}

// F8 historique du bot
async function listForMeeting(user, meetingId) {
  await meetingService.get(user, meetingId);
  return botSessionRepository.listForMeeting(meetingId);
}

async function listDue() {
  return botSessionRepository.listDue();
}

async function findSession(id) {
  const session = await botSessionRepository.findById(id);
  if (!session) throw new HttpError(404, 'Session introuvable.');
  return session;
}

// R5 : planned -> running
async function start(id) {
  const session = await findSession(id);
  checkSessionStatus(session, 'planned');
  try {
    return await botSessionRepository.markRunning(id);
  } catch (error) {
    // R4 : un autre bot tourne déjà
    if (error.code === UNIQUE_VIOLATION) {
      await botSessionRepository.markFailed(id, 'Aucun bot libre.');
      throw new HttpError(409, 'Aucun bot libre : un autre enregistrement est en cours.');
    }
    throw error;
  }
}

// fin du bot, on garde que ce qui est demandé (R5, R6)
async function finish(id, content, summary) {
  const session = await findSession(id);
  checkSessionStatus(session, 'running');
  const keptContent = session.want_transcript ? content : null;
  const keptSummary = session.want_summary ? summary : null;
  if (!keptContent && !keptSummary) {
    throw new HttpError(400, 'Le bot doit envoyer ce qui a été demandé.');
  }
  return transaction(async (client) => {
    const transcript = await transcriptRepository.create(client, id, keptContent, keptSummary);
    await botSessionRepository.markDone(client, id);
    return transcript;
  });
}

// F9 dernier fichier
async function readTranscript(user, meetingId) {
  await meetingService.get(user, meetingId);
  const transcript = await transcriptRepository.findLatestForMeeting(meetingId);
  if (!transcript) throw new HttpError(404, 'Pas encore de fichier pour cette réunion.');
  return transcript;
}

module.exports = { send, cancel, listForMeeting, listDue, start, finish, readTranscript };
