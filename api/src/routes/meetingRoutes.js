const express = require('express');
const v = require('../validation');
const { requireLogin, requireAdmin } = require('../session');
const meetingService = require('../services/meetingService');
const botService = require('../services/botService');

// routes admin des réunions
const router = express.Router();
router.use(requireLogin, requireAdmin);

function readMeeting(body) {
  return {
    title: v.requireText(body.title, 'title', 200),
    startsAt: v.requireDate(body.startsAt, 'startsAt'),
    endsAt: v.requireDate(body.endsAt, 'endsAt'),
    guestIds: v.idList(body.guestIds, 'guestIds'),
  };
}

router.get('/', async (req, res) => {
  const meetings = await meetingService.list(req.user, {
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
    ...readMeeting(req.body),
    organizerId: v.requireId(req.body.organizerId, 'organizerId'),
  });
  res.status(201).json(meeting);
});

router.put('/:id', async (req, res) => {
  res.json(await meetingService.update(req.user, v.requireId(req.params.id, 'id'), readMeeting(req.body)));
});

router.delete('/:id', async (req, res) => {
  await meetingService.remove(req.user, v.requireId(req.params.id, 'id'));
  res.status(204).end();
});

router.post('/:id/bot-sessions', async (req, res) => {
  const session = await botService.send(req.user, v.requireId(req.params.id, 'id'), {
    transcript: v.requireBoolean(req.body.transcript, 'transcript'),
    summary: v.requireBoolean(req.body.summary, 'summary'),
  });
  res.status(201).json(session);
});

router.delete('/:id/bot-sessions', async (req, res) => {
  await botService.cancel(req.user, v.requireId(req.params.id, 'id'));
  res.status(204).end();
});

router.get('/:id/bot-sessions', async (req, res) => {
  res.json(await botService.listForMeeting(req.user, v.requireId(req.params.id, 'id')));
});

router.get('/:id/transcript', async (req, res) => {
  res.json(await botService.readTranscript(req.user, v.requireId(req.params.id, 'id')));
});

module.exports = router;
