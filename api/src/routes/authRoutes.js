const express = require('express');
const { rateLimit } = require('express-rate-limit');
const { requireEmail, requireText } = require('../validation');
const { requireLogin } = require('../session');
const authService = require('../services/authService');

// F1 : connexion, déconnexion, utilisateur connecté.
const router = express.Router();

// 5 essais par minute et par adresse IP : empêche de tester des milliers de mots de passe.
const loginLimit = rateLimit({ windowMs: 60 * 1000, limit: 5 });

router.post('/login', loginLimit, async (req, res) => {
  const email = requireEmail(req.body.email);
  const password = requireText(req.body.password, 'password', 200);
  const user = await authService.login(email, password);
  // Nouvelle session à chaque connexion : un identifiant de session volé avant
  // le login ne sert plus à rien après.
  await new Promise((resolve, reject) => {
    req.session.regenerate((error) => (error ? reject(error) : resolve()));
  });
  req.session.userId = user.id;
  res.json(user);
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => res.status(204).end());
});

router.get('/me', requireLogin, (req, res) => {
  res.json(req.user);
});

module.exports = router;
