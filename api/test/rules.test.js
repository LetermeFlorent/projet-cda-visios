const test = require('node:test');
const assert = require('node:assert');
const rules = require('../src/rules');

// tests des règles métier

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

test('R11 : il faut demander le texte ou le résumé', () => {
  assert.doesNotThrow(() => rules.checkWantsSomething(true, false));
  assert.doesNotThrow(() => rules.checkWantsSomething(false, true));
  assert.throws(() => rules.checkWantsSomething(false, false), { status: 400 });
});

test('R12 : pas de bot si l\'organisateur est sur la liste noire', () => {
  assert.doesNotThrow(() => rules.checkOrganizerNotBlocked({ organizer_blocked: false }));
  assert.throws(() => rules.checkOrganizerNotBlocked({ organizer_blocked: true }), { status: 403 });
});

test('R13 : un admin ne change pas son propre rôle', () => {
  const admin = { id: 1, role: 'admin' };
  assert.doesNotThrow(() => rules.checkNotOwnRole(admin, 2));
  assert.throws(() => rules.checkNotOwnRole(admin, 1), { status: 409 });
});

test('pagination : 20 lignes par page', () => {
  assert.strictEqual(rules.pageOffset(1), 0);
  assert.strictEqual(rules.pageOffset(3), 40);
});
