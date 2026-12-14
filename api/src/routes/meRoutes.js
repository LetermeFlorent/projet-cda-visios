const express = require('express');
const v = require('../validation');
const { requireLogin } = require('../session');
const meetingService = require('../services/meetingService');
const botService = require('../services/botService');
const fileService = require('../services/fileService');

// "mon espace" : seulement ses réunions (R7)
const router = express.Router();
router.use(requireLogin);

router.get('/meetings', async (req, res) => {
  const meetings = await meetingService.list(req.user, {
    when: v.requireOneOf(req.query.when, ['now', 'upcoming'], 'when'),
    page: v.pageNumber(req.query.page),
  });
  res.json(meetings);
});

// demander l'enregistrement
router.post('/meetings/:id/record', async (req, res) => {
  const session = await botService.send(req.user, v.requireId(req.params.id, 'id'), {
    transcript: v.requireBoolean(req.body.transcript, 'transcript'),
    summary: v.requireBoolean(req.body.summary, 'summary'),
  });
  res.status(201).json(session);
});

router.delete('/meetings/:id/record', async (req, res) => {
  await botService.cancel(req.user, v.requireId(req.params.id, 'id'));
  res.status(204).end();
});

router.get('/files', async (req, res) => {
  res.json(await fileService.list(req.user, v.pageNumber(req.query.page)));
});

router.get('/files/:id', async (req, res) => {
  res.json(await fileService.read(req.user, v.requireId(req.params.id, 'id')));
});

router.delete('/files/:id', async (req, res) => {
  await fileService.hide(req.user, v.requireId(req.params.id, 'id'));
  res.status(204).end();
});

module.exports = router;
