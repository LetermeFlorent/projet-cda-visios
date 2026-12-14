const transcriptRepository = require('../repositories/transcriptRepository');

// R9 rgpd : on supprime les vieux textes chaque jour
const ONE_DAY = 24 * 60 * 60 * 1000;

async function cleanOldTranscripts() {
  const days = Number(process.env.RETENTION_DAYS) || 365;
  const deleted = await transcriptRepository.deleteOlderThan(days);
  console.log(`Nettoyage : ${deleted} texte(s) de plus de ${days} jours supprimé(s)`);
}

function startCleanupJob() {
  const run = () => cleanOldTranscripts().catch((error) => console.error(error));
  run();
  setInterval(run, ONE_DAY);
}

module.exports = { startCleanupJob, cleanOldTranscripts };
