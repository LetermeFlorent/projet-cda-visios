const express = require('express');
const v = require('../validation');
const { requireLogin, requireAdmin } = require('../session');
const userService = require('../services/userService');

// F2 : gestion des utilisateurs, toutes les routes sont réservées à l'admin.
const router = express.Router();
router.use(requireLogin, requireAdmin);

const ROLES = ['admin', 'trainer'];

router.get('/', async (req, res) => {
  res.json(await userService.list(v.pageNumber(req.query.page)));
});

router.post('/', async (req, res) => {
  const user = await userService.create({
    email: v.requireEmail(req.body.email),
    displayName: v.requireText(req.body.displayName, 'displayName', 100),
    password: v.requireText(req.body.password, 'password', 200),
    role: v.requireOneOf(req.body.role, ROLES, 'role'),
  });
  res.status(201).json(user);
});

// Modifier le nom, le rôle, ou désactiver le compte (active: false). Champs facultatifs.
router.patch('/:id', async (req, res) => {
  const user = await userService.update(v.requireId(req.params.id, 'id'), {
    displayName: v.optionalText(req.body.displayName, 'displayName', 100),
    role: req.body.role === undefined ? null : v.requireOneOf(req.body.role, ROLES, 'role'),
    active: v.optionalBoolean(req.body.active, 'active'),
  });
  res.json(user);
});

module.exports = router;
