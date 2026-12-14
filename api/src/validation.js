const { HttpError } = require('./errors');

// contrôle des données du client, erreur 400 sinon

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

// invités : 100 au plus
function idList(value, field) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value) || value.length > 100) {
    throw new HttpError(400, `Le champ "${field}" doit être une liste d'identifiants.`);
  }
  return value.map((item) => requireId(item, field));
}

function requireBoolean(value, field) {
  if (typeof value !== 'boolean') {
    throw new HttpError(400, `Le champ "${field}" doit valoir true ou false.`);
  }
  return value;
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

// pages de 20 lignes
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
  idList,
  requireBoolean,
  pageNumber,
};
