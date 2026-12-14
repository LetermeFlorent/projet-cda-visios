const argon2 = require('argon2');
const { HttpError } = require('../errors');
const userRepository = require('../repositories/userRepository');

// F1 connexion
// même message pour tous les échecs, on devine pas les emails
async function login(email, password) {
  const user = await userRepository.findByEmailForLogin(email);
  const passwordOk = user && (await argon2.verify(user.password_hash, password));
  if (!passwordOk || user.role === 'blocked') {
    throw new HttpError(401, 'Email ou mot de passe incorrect.');
  }
  delete user.password_hash;
  return user;
}

module.exports = { login };
