const crypto = require('node:crypto');
const { HttpError } = require('./errors');
const userRepository = require('./repositories/userRepository');

// Mémoire de connexion. Dans Teams, l'app s'affiche dans un cadre (iframe) d'un autre site :
// les cookies y sont souvent bloqués. On utilise donc un "jeton" à la place :
// au login, le serveur tire un texte au hasard, le garde ici avec l'id de l'utilisateur,
// et le navigateur le renvoie dans l'en-tête "Authorization: Bearer <jeton>" à chaque requête.
// Les jetons sont gardés en mémoire du serveur : ils disparaissent au redémarrage.
const sessions = new Map();

// Une connexion dure 8 heures.
const SESSION_DURATION = 8 * 60 * 60 * 1000;

function createSession(userId) {
  // 32 octets au hasard : impossible à deviner.
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { userId, expiresAt: Date.now() + SESSION_DURATION });
  return token;
}

// Lit le jeton envoyé dans l'en-tête Authorization.
function readToken(req) {
  return (req.get('authorization') || '').replace('Bearer ', '');
}

function deleteSession(req) {
  sessions.delete(readToken(req));
}

// Laisse passer seulement un utilisateur connecté et toujours actif.
// L'utilisateur est relu en base à chaque requête : un compte désactivé (R8)
// est donc refusé tout de suite, même s'il était déjà connecté.
async function requireLogin(req, res, next) {
  const token = readToken(req);
  const session = sessions.get(token);
  if (!session || session.expiresAt < Date.now()) {
    sessions.delete(token);
    throw new HttpError(401, 'Connexion requise.');
  }
  const user = await userRepository.findById(session.userId);
  if (!user || !user.active) {
    sessions.delete(token);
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

// Le faux bot ne se connecte pas comme un utilisateur : il envoie son propre jeton secret,
// écrit dans le fichier .env (BOT_TOKEN).
function requireBotToken(req, res, next) {
  // On compare les empreintes des deux jetons avec timingSafeEqual :
  // la comparaison prend toujours le même temps, un attaquant ne peut pas
  // deviner le jeton lettre par lettre en mesurant la durée des réponses.
  const sentHash = crypto.createHash('sha256').update(readToken(req)).digest();
  const realHash = crypto.createHash('sha256').update(process.env.BOT_TOKEN).digest();
  if (!crypto.timingSafeEqual(sentHash, realHash)) {
    throw new HttpError(401, 'Jeton du bot invalide.');
  }
  next();
}

module.exports = { createSession, deleteSession, requireLogin, requireAdmin, requireBotToken };
