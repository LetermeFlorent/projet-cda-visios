const express = require('express');
const v = require('../validation');
const { requireLogin, requireAdmin } = require('../session');
const blacklistService = require('../services/blacklistService');

// liste noire R12, admin seulement
const router = express.Router();
router.use(requireLogin, requireAdmin);

router.get('/', async (req, res) => {
  res.json(await blacklistService.list());
});

router.post('/', async (req, res) => {
  await blacklistService.add(req.user, v.requireId(req.body.userId, 'userId'));
  res.status(204).end();
});

router.delete('/:userId', async (req, res) => {
  await blacklistService.remove(v.requireId(req.params.userId, 'userId'));
  res.status(204).end();
});

module.exports = router;
