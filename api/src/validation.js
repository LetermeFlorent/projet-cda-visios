const { HttpError } = require('./errors');

// Petites fonctions de contrôle des données envoyées par le navigateur.
// Chacune renvoie la valeur propre, ou lance une erreur 400 avec un message clair.
// Règle de sécurité : on ne fait jamais confiance à ce qui vient du client.

function requireText(value, field, maxLength = 200) {
  if (typeof value !== 'string' || value.trim() === '' || value.length > maxLength) {
    throw new HttpError(400, `Le champ "${field}" est obligatoire (${maxLength} caractères maximum).`);
  }
  return value.trim();
}

function optionalText(value, field, maxLength = 200) {
  if (value === undefined || value === null || value === '') return null;
  return requireText(value, field, maxLength);
}

function requireEmail(value) {
  const email = requireText(value, 'email', 254);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    throw new HttpError(400, 'Adresse email invalide.');
  }
  return email;
}

// Un identifiant est un nombre entier positif (1, 2, 3...).
function requireId(value, field) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1) {
    throw new HttpError(400, `Le champ "${field}" doit être un identifiant valide.`);
  }
  return number;
}

function optionalId(value, field) {
  if (value === undefined || value === null || value === '') return null;
  return requireId(value, field);
}

function requireDate(value, field) {
  const date = new Date(value);
  if (typeof value !== 'string' || Number.isNaN(date.getTime())) {
    throw new HttpError(400, `Le champ "${field}" doit être une date valide.`);
  }
  return date;
}

function optionalDate(value, field) {
  if (value === undefined || value === null || value === '') return null;
  return requireDate(value, field);
}

function requireOneOf(value, allowed, field) {
  if (!allowed.includes(value)) {
    throw new HttpError(400, `Le champ "${field}" doit valoir : ${allowed.join(', ')}.`);
  }
  return value;
}

function optionalBoolean(value, field) {
  if (value === undefined) return null;
  if (typeof value !== 'boolean') {
    throw new HttpError(400, `Le champ "${field}" doit valoir true ou false.`);
  }
  return value;
}

// Numéro de page des listes (1 par défaut). Les listes sont coupées par pages
// de 20 lignes pour garder des réponses légères (éco-conception).
function pageNumber(value) {
  if (value === undefined || value === '') return 1;
  return requireId(value, 'page');
}

module.exports = {
  requireText,
  optionalText,
  requireEmail,
  requireId,
  optionalId,
  requireDate,
  optionalDate,
  requireOneOf,
  optionalBoolean,
  pageNumber,
};
