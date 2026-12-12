const transcriptRepository = require('../repositories/transcriptRepository');

// F12 et R9 (RGPD) : les textes des réunions ne sont pas gardés pour toujours.
// Une fois par jour, on supprime ceux plus vieux que RETENTION_DAYS jours (365 par défaut).
const ONE_DAY = 24 * 60 * 60 * 1000;

async function cleanOldTranscripts() {
  const days = Number(process.env.RETENTION_DAYS) || 365;
  const deleted = await transcriptRepository.deleteOlderThan(days);
  console.log(`Nettoyage : ${deleted} texte(s) de plus de ${days} jours supprimé(s)`);
}

// Lance le nettoyage au démarrage du serveur, puis toutes les 24 heures.
function startCleanupJob() {
  const run = () => cleanOldTranscripts().catch((error) => console.error(error));
  run();
  setInterval(run, ONE_DAY);
}

module.exports = { startCleanupJob, cleanOldTranscripts };
