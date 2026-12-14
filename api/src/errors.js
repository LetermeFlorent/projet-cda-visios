// erreur prévue avec son code HTTP
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// codes postgres quand une contrainte casse
const UNIQUE_VIOLATION = '23505';
const FOREIGN_KEY_VIOLATION = '23503';
const CHECK_VIOLATION = '23514';

// middleware d'erreur, express le reconnaît à ses 4 paramètres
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
  // erreur imprévue : le détail reste dans le journal
  console.error(error);
  res.status(500).json({ error: 'Erreur du serveur.' });
}

module.exports = { HttpError, errorHandler, UNIQUE_VIOLATION };
