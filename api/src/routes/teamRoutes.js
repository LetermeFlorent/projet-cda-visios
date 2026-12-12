const express = require('express');
const v = require('../validation');
const { requireLogin, requireAdmin } = require('../session');
const teamService = require('../services/teamService');

// F3 et F4 : équipes, canaux, membres.
// Lecture pour tout utilisateur connecté, modifications pour l'admin seulement.
const router = express.Router();
router.use(requireLogin);

router.get('/', async (req, res) => {
  res.json(await teamService.list(req.user));
});

router.post('/', requireAdmin, async (req, res) => {
  const team = await teamService.create(v.requireText(req.body.name, 'name', 100));
  res.status(201).json(team);
});

router.patch('/:id', requireAdmin, async (req, res) => {
  const team = await teamService.update(v.requireId(req.params.id, 'id'), {
    name: v.optionalText(req.body.name, 'name', 100),
    active: v.optionalBoolean(req.body.active, 'active'),
  });
  res.json(team);
});

router.delete('/:id', requireAdmin, async (req, res) => {
  await teamService.remove(v.requireId(req.params.id, 'id'));
  res.status(204).end();
});

router.get('/:id/channels', async (req, res) => {
  res.json(await teamService.listChannels(req.user, v.requireId(req.params.id, 'id')));
});

router.post('/:id/channels', requireAdmin, async (req, res) => {
  const teamId = v.requireId(req.params.id, 'id');
  const channel = await teamService.createChannel(teamId, v.requireText(req.body.name, 'name', 100));
  res.status(201).json(channel);
});

router.delete('/:id/channels/:channelId', requireAdmin, async (req, res) => {
  await teamService.removeChannel(v.requireId(req.params.channelId, 'channelId'));
  res.status(204).end();
});

router.get('/:id/members', requireAdmin, async (req, res) => {
  res.json(await teamService.listMembers(v.requireId(req.params.id, 'id')));
});

router.post('/:id/members', requireAdmin, async (req, res) => {
  await teamService.addMember(v.requireId(req.params.id, 'id'), v.requireId(req.body.userId, 'userId'));
  res.status(201).end();
});

router.delete('/:id/members/:userId', requireAdmin, async (req, res) => {
  await teamService.removeMember(v.requireId(req.params.id, 'id'), v.requireId(req.params.userId, 'userId'));
  res.status(204).end();
});

module.exports = router;
