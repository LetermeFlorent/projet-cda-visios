const express = require('express');
const v = require('../validation');
const { requireLogin, requireAdmin } = require('../session');
const userService = require('../services/userService');

// F2 : admin seulement
const router = express.Router();
router.use(requireLogin, requireAdmin);

const ROLES = ['admin', 'user', 'blocked'];

router.get('/', async (req, res) => {
  res.json(await userService.list(v.pageNumber(req.query.page)));
});

router.get('/choices', async (req, res) => {
  res.json(await userService.listChoices());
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

router.patch('/:id', async (req, res) => {
  const user = await userService.update(req.user, v.requireId(req.params.id, 'id'), {
    displayName: v.optionalText(req.body.displayName, 'displayName', 100),
    role: req.body.role === undefined ? null : v.requireOneOf(req.body.role, ROLES, 'role'),
  });
  res.json(user);
});

module.exports = router;
