const { HttpError } = require('./errors');

// règles métier sans base, faciles à tester

const PAGE_SIZE = 20;

// R1 : la fin après le début
function checkMeetingDates(startsAt, endsAt) {
  if (endsAt <= startsAt) {
    throw new HttpError(400, 'La réunion doit finir après son début.');
  }
}

// R2 : bot seulement pour une réunion pas finie
function checkMeetingNotEnded(meeting, now = new Date()) {
  if (new Date(meeting.ends_at) <= now) {
    throw new HttpError(409, 'Réunion déjà terminée.');
  }
}

// R5 : planned -> running -> done ou failed
function checkSessionStatus(session, expectedStatus) {
  if (session.status !== expectedStatus) {
    throw new HttpError(409, `La session est "${session.status}", elle devrait être "${expectedStatus}".`);
  }
}

// R11 : au moins texte ou résumé
function checkWantsSomething(transcript, summary) {
  if (!transcript && !summary) {
    throw new HttpError(400, 'Choisissez au moins le texte ou le résumé.');
  }
}

// R12 : pas de bot si organisateur en liste noire
function checkOrganizerNotBlocked(meeting) {
  if (meeting.organizer_blocked) {
    throw new HttpError(403, "L'organisateur de cette réunion refuse le bot (liste noire).");
  }
}

// R13 : un admin change pas son propre rôle
function checkNotOwnRole(user, targetId) {
  if (user.id === targetId) {
    throw new HttpError(409, 'Vous ne pouvez pas changer votre propre rôle.');
  }
}

function pageOffset(page) {
  return (page - 1) * PAGE_SIZE;
}

module.exports = {
  PAGE_SIZE,
  checkMeetingDates,
  checkMeetingNotEnded,
  checkSessionStatus,
  checkWantsSomething,
  checkOrganizerNotBlocked,
  checkNotOwnRole,
  pageOffset,
};
