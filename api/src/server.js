const path = require('node:path');
const express = require('express');
const helmet = require('helmet');
const { query } = require('./db');
const { errorHandler } = require('./errors');
const { sessionMiddleware } = require('./session');
const { startCleanupJob } = require('./jobs/cleanup');

// Le serveur refuse de démarrer si un secret manque dans le fichier .env.
for (const name of ['DATABASE_URL', 'SESSION_SECRET', 'BOT_TOKEN']) {
  if (!process.env[name]) {
    throw new Error(`Variable ${name} manquante dans le fichier .env`);
  }
}

const app = express();

// En-têtes de sécurité HTTP posés par helmet (anti-clickjacking, anti-XSS...).
app.use(helmet());
// Lit le corps JSON des requêtes et le met dans req.body.
app.use(express.json({ limit: '2mb' }));
app.use(sessionMiddleware);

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
app.listen(port, () => {
  console.log(`Serveur lancé sur http://localhost:${port}`);
  startCleanupJob();
});
