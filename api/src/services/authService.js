const argon2 = require('argon2');
const { HttpError } = require('../errors');
const userRepository = require('../repositories/userRepository');

// F1 : vérifie l'email et le mot de passe, renvoie l'utilisateur sans son hash.
// Même message pour "email inconnu", "mauvais mot de passe" et "compte désactivé" (R8) :
// un attaquant ne peut pas savoir quelles adresses existent.
async function login(email, password) {
  const user = await userRepository.findByEmailForLogin(email);
  const passwordOk = user && (await argon2.verify(user.password_hash, password));
  if (!passwordOk || !user.active) {
    throw new HttpError(401, 'Email ou mot de passe incorrect.');
  }
  delete user.password_hash;
  return user;
}

module.exports = { login };
