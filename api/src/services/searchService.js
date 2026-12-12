const transcriptRepository = require('../repositories/transcriptRepository');
const statsRepository = require('../repositories/statsRepository');

// F10 : recherche dans les textes, limitée aux réunions visibles (R7).
async function search(user, words, page) {
  return transcriptRepository.search(user, words, page);
}

// F11 : chiffres d'activité pour le tableau de bord admin.
async function stats(year) {
  return statsRepository.byTeamAndMonth(year);
}

module.exports = { search, stats };
