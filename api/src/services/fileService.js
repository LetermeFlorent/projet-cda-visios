const { HttpError } = require('../errors');
const transcriptRepository = require('../repositories/transcriptRepository');

// "mes fichiers" de l'utilisateur

async function list(user, page) {
  return transcriptRepository.listForUser(user, page);
}

async function read(user, id) {
  const file = await transcriptRepository.findVisible(user, id);
  if (!file) throw new HttpError(404, 'Fichier introuvable.');
  return file;
}

// cacher un fichier juste pour lui
async function hide(user, id) {
  await read(user, id);
  await transcriptRepository.hide(user.id, id);
}

module.exports = { list, read, hide };
