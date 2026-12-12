const express = require('express');
const v = require('../validation');
const { requireLogin } = require('../session');
const meetingService = require('../services/meetingService');
const botService = require('../services/botService');

// F5 à F9 : réunions, envoi du bot, suivi et lecture du texte.
// Ouvert à tout utilisateur connecté ; les services limitent aux équipes visibles (R7).
const router = express.Router();
router.use(requireLogin);

// Exemple : GET /api/meetings?team=1&when=upcoming&page=2
router.get('/', async (req, res) => {
  const meetings = await meetingService.list(req.user, {
    teamId: v.optionalId(req.query.team, 'team'),
    channelId: v.optionalId(req.query.channel, 'channel'),
    from: v.optionalDate(req.query.from, 'from'),
    to: v.optionalDate(req.query.to, 'to'),
    when: req.query.when ? v.requireOneOf(req.query.when, ['now', 'upcoming', 'past'], 'when') : null,
    page: v.pageNumber(req.query.page),
  });
  res.json(meetings);
});

router.get('/:id', async (req, res) => {
  res.json(await meetingService.get(req.user, v.requireId(req.params.id, 'id')));
});

router.post('/', async (req, res) => {
  const meeting = await meetingService.create(req.user, {
    channelId: v.requireId(req.body.channelId, 'channelId'),
    title: v.requireText(req.body.title, 'title', 200),
    startsAt: v.requireDate(req.body.startsAt, 'startsAt'),
    endsAt: v.requireDate(req.body.endsAt, 'endsAt'),
  });
  res.status(201).json(meeting);
});

router.put('/:id', async (req, res) => {
  const meeting = await meetingService.update(req.user, v.requireId(req.params.id, 'id'), {
    title: v.requireText(req.body.title, 'title', 200),
    startsAt: v.requireDate(req.body.startsAt, 'startsAt'),
    endsAt: v.requireDate(req.body.endsAt, 'endsAt'),
  });
  res.json(meeting);
});

router.delete('/:id', async (req, res) => {
  await meetingService.remove(req.user, v.requireId(req.params.id, 'id'));
  res.status(204).end();
});

router.post('/:id/bot-sessions', async (req, res) => {
  const session = await botService.send(req.user, v.requireId(req.params.id, 'id'));
  res.status(201).json(session);
});

router.get('/:id/bot-sessions', async (req, res) => {
  res.json(await botService.listForMeeting(req.user, v.requireId(req.params.id, 'id')));
});

router.get('/:id/transcript', async (req, res) => {
  res.json(await botService.readTranscript(req.user, v.requireId(req.params.id, 'id')));
});

module.exports = router;
