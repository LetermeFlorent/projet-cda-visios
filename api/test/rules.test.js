const test = require('node:test');
const assert = require('node:assert');
const rules = require('../src/rules');

// Tests des règles métier de src/rules.js, lancés avec "npm test".
// Chaque test vérifie qu'une règle accepte le bon cas et refuse le mauvais.

const startsAt = new Date('2026-03-01T10:00:00Z');
const endsAt = new Date('2026-03-01T11:00:00Z');

test('R1 : la réunion doit finir après son début', () => {
  assert.doesNotThrow(() => rules.checkMeetingDates(startsAt, endsAt));
  assert.throws(() => rules.checkMeetingDates(endsAt, startsAt), { status: 400 });
  assert.throws(() => rules.checkMeetingDates(startsAt, startsAt), { status: 400 });
});

test('R2 : pas de bot pour une réunion terminée', () => {
  const meeting = { ends_at: endsAt };
  const before = new Date('2026-03-01T10:30:00Z');
  const after = new Date('2026-03-01T11:30:00Z');
  assert.doesNotThrow(() => rules.checkMeetingNotEnded(meeting, before));
  assert.throws(() => rules.checkMeetingNotEnded(meeting, after), { status: 409 });
});

test('R5 : une session suit planned puis running puis done', () => {
  assert.doesNotThrow(() => rules.checkSessionStatus({ status: 'planned' }, 'planned'));
  assert.throws(() => rules.checkSessionStatus({ status: 'done' }, 'planned'), { status: 409 });
  assert.throws(() => rules.checkSessionStatus({ status: 'planned' }, 'running'), { status: 409 });
});

test('F6 : seul le créateur ou un admin modifie une réunion', () => {
  const meeting = { created_by: 2 };
  const creator = { id: 2, role: 'trainer' };
  const otherTrainer = { id: 3, role: 'trainer' };
  const admin = { id: 1, role: 'admin' };
  assert.doesNotThrow(() => rules.checkCanEditMeeting(creator, meeting));
  assert.doesNotThrow(() => rules.checkCanEditMeeting(admin, meeting));
  assert.throws(() => rules.checkCanEditMeeting(otherTrainer, meeting), { status: 403 });
});

test('pagination : 20 lignes par page', () => {
  assert.strictEqual(rules.pageOffset(1), 0);
  assert.strictEqual(rules.pageOffset(3), 40);
});
