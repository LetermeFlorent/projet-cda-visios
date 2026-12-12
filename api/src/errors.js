// Erreur "prévue" : elle porte le code HTTP à renvoyer (400, 401, 403, 404, 409).
// Les services la lancent avec "throw", le middleware plus bas la transforme en réponse.
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Codes d'erreur envoyés par PostgreSQL quand une contrainte de la base est violée.
const UNIQUE_VIOLATION = '23505';
const FOREIGN_KEY_VIOLATION = '23503';
const CHECK_VIOLATION = '23514';

// Middleware d'erreur : Express l'appelle dès qu'une route lance une erreur.
// Il a 4 paramètres, c'est comme ça qu'Express le reconnaît.
function errorHandler(error, req, res, next) {
  if (error instanceof HttpError) {
    return res.status(error.status).json({ error: error.message });
  }
  if (error.code === UNIQUE_VIOLATION) {
    return res.status(409).json({ error: 'Cette donnée existe déjà.' });
  }
  if (error.code === FOREIGN_KEY_VIOLATION) {
    return res.status(409).json({ error: 'Impossible : cette donnée est encore utilisée ailleurs.' });
  }
  if (error.code === CHECK_VIOLATION) {
    return res.status(400).json({ error: 'Donnée refusée par la base.' });
  }
  // Erreur imprévue : le détail va dans le journal du serveur, jamais au client
  // (il pourrait révéler des informations sur le code ou la base).
  console.error(error);
  res.status(500).json({ error: 'Erreur du serveur.' });
}

module.exports = { HttpError, errorHandler, UNIQUE_VIOLATION };
