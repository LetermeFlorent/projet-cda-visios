const crypto = require('node:crypto');
const { HttpError } = require('./errors');
const userRepository = require('./repositories/userRepository');

// jeton au lieu de cookie car teams bloque les cookies en iframe
// les jetons sont en mémoire, perdus au redémarrage
const sessions = new Map();

const SESSION_DURATION = 8 * 60 * 60 * 1000;

function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { userId, expiresAt: Date.now() + SESSION_DURATION });
  return token;
}

function readToken(req) {
  return (req.get('authorization') || '').replace('Bearer ', '');
}

function deleteSession(req) {
  sessions.delete(readToken(req));
}

// utilisateur relu en base, un compte bloqué est refusé direct (R8)
async function requireLogin(req, res, next) {
  const token = readToken(req);
  const session = sessions.get(token);
  if (!session || session.expiresAt < Date.now()) {
    sessions.delete(token);
    throw new HttpError(401, 'Connexion requise.');
  }
  const user = await userRepository.findById(session.userId);
  if (!user || user.role === 'blocked') {
    sessions.delete(token);
    throw new HttpError(401, 'Connexion requise.');
  }
  req.user = user;
  next();
}

// admin seulement, après requireLogin
function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    throw new HttpError(403, 'Réservé aux administrateurs.');
  }
  next();
}

// le faux bot envoie son jeton BOT_TOKEN
function requireBotToken(req, res, next) {
  // comparaison en temps constant
  const sentHash = crypto.createHash('sha256').update(readToken(req)).digest();
  const realHash = crypto.createHash('sha256').update(process.env.BOT_TOKEN).digest();
  if (!crypto.timingSafeEqual(sentHash, realHash)) {
    throw new HttpError(401, 'Jeton du bot invalide.');
  }
  next();
}

module.exports = { createSession, deleteSession, requireLogin, requireAdmin, requireBotToken };
