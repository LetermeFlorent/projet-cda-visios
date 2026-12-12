const { HttpError } = require('./errors');

// Les règles métier du cahier des charges qui dépendent de l'heure ou de l'utilisateur.
// Elles sont ici, sans base de données, pour être testées facilement (dossier test/).
// Les autres règles (R3, R4, R6, R10) sont tenues directement par la base (db/schema.sql).

// Nombre de lignes par page dans toutes les listes.
const PAGE_SIZE = 20;

// R1 : une réunion finit après avoir commencé.
function checkMeetingDates(startsAt, endsAt) {
  if (endsAt <= startsAt) {
    throw new HttpError(400, 'La réunion doit finir après son début.');
  }
}

// R2 : on ne peut envoyer le bot qu'à une réunion pas encore finie.
function checkMeetingNotEnded(meeting, now = new Date()) {
  if (new Date(meeting.ends_at) <= now) {
    throw new HttpError(409, 'Réunion déjà terminée.');
  }
}

// R5 : une session suit toujours planned -> running -> done (ou failed).
function checkSessionStatus(session, expectedStatus) {
  if (session.status !== expectedStatus) {
    throw new HttpError(409, `La session est "${session.status}", elle devrait être "${expectedStatus}".`);
  }
}

// F6 : l'admin modifie toutes les réunions, un formateur seulement celles qu'il a créées.
function checkCanEditMeeting(user, meeting) {
  if (user.role !== 'admin' && meeting.created_by !== user.id) {
    throw new HttpError(403, 'Seul le créateur de la réunion ou un admin peut la modifier.');
  }
}

// Décalage SQL (OFFSET) correspondant à un numéro de page.
function pageOffset(page) {
  return (page - 1) * PAGE_SIZE;
}

module.exports = {
  PAGE_SIZE,
  checkMeetingDates,
  checkMeetingNotEnded,
  checkSessionStatus,
  checkCanEditMeeting,
  pageOffset,
};
