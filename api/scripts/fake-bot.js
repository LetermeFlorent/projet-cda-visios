// Faux bot : il joue le rôle du vrai bot Teams, hors du projet.
// Il demande à l'API les sessions à démarrer, démarre chacune,
// puis envoie un texte d'exemple. Il parle à l'API comme un client normal,
// avec son jeton secret BOT_TOKEN.

const apiUrl = process.env.API_URL || 'http://localhost:3000';
const headers = {
  Authorization: `Bearer ${process.env.BOT_TOKEN}`,
  'Content-Type': 'application/json',
};

const SAMPLE_TEXT =
  "Bonjour à tous. Aujourd'hui nous faisons le point sur le planning des examens " +
  "et sur les dossiers à rendre avant la fin du mois.";
const SAMPLE_SUMMARY = 'Point sur le planning des examens et les dossiers à rendre.';

// Envoie une requête à l'API et renvoie la réponse en JSON.
async function callApi(method, path, body) {
  const response = await fetch(apiUrl + path, { method, headers, body: JSON.stringify(body) });
  const data = await response.json();
  return { ok: response.ok, data };
}

async function main() {
  const due = await callApi('GET', '/api/bot/sessions/due');
  if (!due.ok) throw new Error(due.data.error);
  console.log(`${due.data.length} session(s) à traiter`);

  for (const session of due.data) {
    const started = await callApi('POST', `/api/bot/sessions/${session.id}/start`);
    if (!started.ok) {
      console.log(`Session ${session.id} : ${started.data.error}`);
      continue;
    }
    // Un vrai bot enregistrerait ici la réunion jusqu'à la fin.
    const done = await callApi('POST', `/api/bot/sessions/${session.id}/transcript`, {
      content: SAMPLE_TEXT,
      summary: SAMPLE_SUMMARY,
    });
    console.log(`Session ${session.id} : ${done.ok ? 'texte envoyé' : done.data.error}`);
  }
}

main();
