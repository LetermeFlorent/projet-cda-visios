const fs = require('node:fs');
const https = require('node:https');
const path = require('node:path');
const express = require('express');
const helmet = require('helmet');
const { query } = require('./db');
const { errorHandler } = require('./errors');
const { startCleanupJob } = require('./jobs/cleanup');

// pas de démarrage si un secret manque dans .env
for (const name of ['DATABASE_URL', 'BOT_TOKEN']) {
  if (!process.env[name]) {
    throw new Error(`Variable ${name} manquante dans le fichier .env`);
  }
}

const app = express();

// derrière le tunnel, l'ip du visiteur vient d'un en-tête
app.set('trust proxy', 1);

// en-têtes de sécurité, teams a le droit de mettre l'app en iframe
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
        // teams charge sa liste de domaines ici
        'connect-src': ["'self'", 'https://res.cdn.office.net'],
      },
    },
  }),
);
app.use(express.json({ limit: '2mb' }));

// vérifie que le serveur et la base marchent
app.get('/api/health', async (req, res) => {
  await query('SELECT 1');
  res.json({ status: 'ok' });
});

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/me', require('./routes/meRoutes'));
app.use('/api/meetings', require('./routes/meetingRoutes'));
app.use('/api/blacklist', require('./routes/blacklistRoutes'));
app.use('/api/bot', require('./routes/botRoutes'));

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Adresse inconnue.' });
});

// le site react est servi par le même serveur
const webFolder = path.join(__dirname, '..', '..', 'web', 'dist');
app.use(express.static(webFolder));
app.get(/^\/(?!api\/).*/, (req, res) => {
  res.sendFile(path.join(webFolder, 'index.html'));
});

// toujours en dernier
app.use(errorHandler);

const port = Number(process.env.PORT) || 3000;

// https si un certificat est dans .env, seulement en localhost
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
