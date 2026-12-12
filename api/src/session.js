const crypto = require('node:crypto');
const session = require('express-session');
const { HttpError } = require('./errors');
const userRepository = require('./repositories/userRepository');

// Mémoire de connexion : après le login, le serveur retient l'id de l'utilisateur
// dans une "session", et le navigateur garde seulement un cookie qui la désigne.
// Les sessions sont gardées en mémoire du serveur : elles disparaissent au redémarrage,
// ce qui suffit pour un seul serveur.
const sessionMiddleware = session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    // Le JavaScript de la page ne peut pas lire le cookie (protège contre le vol par XSS).
    httpOnly: true,
    // Le cookie n'est jamais envoyé depuis un autre site (protège contre le CSRF).
    sameSite: 'strict',
    // Cookie envoyé seulement en HTTPS quand le site est en HTTPS.
    secure: 'auto',
    // Connexion valable 8 heures.
    maxAge: 8 * 60 * 60 * 1000,
  },
});

// Laisse passer seulement un utilisateur connecté et toujours actif.
// L'utilisateur est relu en base à chaque requête : un compte désactivé (R8)
// est donc refusé tout de suite, même s'il était déjà connecté.
async function requireLogin(req, res, next) {
  const userId = req.session.userId;
  if (!userId) {
    throw new HttpError(401, 'Connexion requise.');
  }
  const user = await userRepository.findById(userId);
  if (!user || !user.active) {
    req.session.destroy(() => {});
    throw new HttpError(401, 'Connexion requise.');
  }
  // Les routes suivantes trouvent l'utilisateur connecté dans req.user.
  req.user = user;
  next();
}

// Laisse passer seulement un admin. Toujours placé après requireLogin.
function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    throw new HttpError(403, 'Réservé aux administrateurs.');
  }
  next();
}

// Le faux bot ne se connecte pas comme un utilisateur : il envoie un jeton secret
// dans l'en-tête "Authorization: Bearer <jeton>".
function requireBotToken(req, res, next) {
  const sent = (req.get('authorization') || '').replace('Bearer ', '');
  // On compare les empreintes des deux jetons avec timingSafeEqual :
  // la comparaison prend toujours le même temps, un attaquant ne peut pas
  // deviner le jeton lettre par lettre en mesurant la durée des réponses.
  const sentHash = crypto.createHash('sha256').update(sent).digest();
  const realHash = crypto.createHash('sha256').update(process.env.BOT_TOKEN).digest();
  if (!crypto.timingSafeEqual(sentHash, realHash)) {
    throw new HttpError(401, 'Jeton du bot invalide.');
  }
  next();
}

module.exports = { sessionMiddleware, requireLogin, requireAdmin, requireBotToken };
