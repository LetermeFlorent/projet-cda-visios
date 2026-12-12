const fs = require('node:fs');
const https = require('node:https');
const path = require('node:path');
const express = require('express');
const helmet = require('helmet');
const { query } = require('./db');
const { errorHandler } = require('./errors');
const { startCleanupJob } = require('./jobs/cleanup');

// Le serveur refuse de démarrer si un secret manque dans le fichier .env.
for (const name of ['DATABASE_URL', 'BOT_TOKEN']) {
  if (!process.env[name]) {
    throw new Error(`Variable ${name} manquante dans le fichier .env`);
  }
}

const app = express();

// Derrière le tunnel HTTPS, l'adresse IP du visiteur arrive dans un en-tête ajouté
// par le tunnel : on lui fait confiance pour que la limite de connexions marche.
app.set('trust proxy', 1);

// En-têtes de sécurité HTTP posés par helmet (anti-XSS...).
// L'app doit pouvoir s'afficher dans Teams, qui la met dans un cadre (iframe) :
// "frame-ancestors" donne la liste des sites Microsoft autorisés à l'afficher,
// tous les autres sont refusés (anti-clickjacking).
app.use(
  helmet({
    frameguard: false,
    contentSecurityPolicy: {
      directives: {
        'frame-ancestors': [
          "'self'",
          'https://*.cloud.microsoft',
          'https://teams.microsoft.com',
          'https://*.teams.microsoft.com',
          'https://*.microsoft365.com',
          'https://*.office.com',
        ],
        // La bibliothèque Teams télécharge sa liste de domaines sûrs sur ce site.
        'connect-src': ["'self'", 'https://res.cdn.office.net'],
      },
    },
  }),
);
// Lit le corps JSON des requêtes et le met dans req.body.
app.use(express.json({ limit: '2mb' }));

// Répond "ok" si le serveur et la base de données marchent.
app.get('/api/health', async (req, res) => {
  await query('SELECT 1');
  res.json({ status: 'ok' });
});

// Chaque groupe d'adresses est géré par son fichier dans routes/.
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/teams', require('./routes/teamRoutes'));
app.use('/api/meetings', require('./routes/meetingRoutes'));
app.use('/api/bot', require('./routes/botRoutes'));
app.use('/api', require('./routes/searchRoutes'));

// Adresse /api inconnue : réponse 404 en JSON.
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Adresse inconnue.' });
});

// Le site React construit (web/dist) est servi par ce même serveur.
// Toute adresse hors /api renvoie index.html : c'est React qui affiche la bonne page.
const webFolder = path.join(__dirname, '..', '..', 'web', 'dist');
app.use(express.static(webFolder));
app.get(/^\/(?!api\/).*/, (req, res) => {
  res.sendFile(path.join(webFolder, 'index.html'));
});

// Toujours en dernier : transforme les erreurs en réponses JSON.
app.use(errorHandler);

const port = Number(process.env.PORT) || 3000;

// Teams n'affiche que des pages en HTTPS. Si un certificat est donné dans .env
// (HTTPS_CERT et HTTPS_KEY), le serveur parle HTTPS ; sinon, HTTP simple.
// "localhost" : seul ce PC peut ouvrir l'app, pas les autres machines du réseau.
function start() {
  console.log(`Serveur lancé sur le port ${port}`);
  startCleanupJob();
}
if (process.env.HTTPS_CERT) {
  const certificate = {
    cert: fs.readFileSync(process.env.HTTPS_CERT),
    key: fs.readFileSync(process.env.HTTPS_KEY),
  };
  https.createServer(certificate, app).listen(port, 'localhost', start);
} else {
  app.listen(port, 'localhost', start);
}
