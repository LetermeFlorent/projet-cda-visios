const express = require('express');
const v = require('../validation');
const { requireBotToken } = require('../session');
const botService = require('../services/botService');

// Routes appelées par le bot (scripts/fake-bot.js), protégées par son jeton secret.
const router = express.Router();
router.use(requireBotToken);

router.get('/sessions/due', async (req, res) => {
  res.json(await botService.listDue());
});

router.post('/sessions/:id/start', async (req, res) => {
  res.json(await botService.start(v.requireId(req.params.id, 'id')));
});

router.post('/sessions/:id/transcript', async (req, res) => {
  const transcript = await botService.finish(
    v.requireId(req.params.id, 'id'),
    v.requireText(req.body.content, 'content', 1000000),
    v.optionalText(req.body.summary, 'summary', 5000),
  );
  res.status(201).json(transcript);
});

module.exports = router;
