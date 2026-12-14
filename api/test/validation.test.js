const test = require('node:test');
const assert = require('node:assert');
const v = require('../src/validation');

// tests de validation.js

test('texte obligatoire', () => {
  assert.strictEqual(v.requireText('  Cours  ', 'title'), 'Cours');
  assert.throws(() => v.requireText('', 'title'), { status: 400 });
  assert.throws(() => v.requireText('x'.repeat(201), 'title'), { status: 400 });
  assert.throws(() => v.requireText(12, 'title'), { status: 400 });
});

test('email', () => {
  assert.strictEqual(v.requireEmail('a@b.fr'), 'a@b.fr');
  assert.throws(() => v.requireEmail('pas-un-email'), { status: 400 });
});

test('identifiant', () => {
  assert.strictEqual(v.requireId('12', 'id'), 12);
  assert.throws(() => v.requireId('-1', 'id'), { status: 400 });
  assert.throws(() => v.requireId('abc', 'id'), { status: 400 });
  assert.strictEqual(v.optionalId('', 'id'), null);
});

test('date', () => {
  assert.ok(v.requireDate('2026-03-01T10:00:00Z', 'startsAt') instanceof Date);
  assert.throws(() => v.requireDate('demain', 'startsAt'), { status: 400 });
});

test('rôle', () => {
  assert.strictEqual(v.requireOneOf('admin', ['admin', 'user', 'blocked'], 'role'), 'admin');
  assert.throws(() => v.requireOneOf('chef', ['admin', 'user', 'blocked'], 'role'), { status: 400 });
});

test('liste d\'invités', () => {
  assert.deepStrictEqual(v.idList(undefined, 'guestIds'), []);
  assert.deepStrictEqual(v.idList(['2', 3], 'guestIds'), [2, 3]);
  assert.throws(() => v.idList('2', 'guestIds'), { status: 400 });
  assert.throws(() => v.idList([0], 'guestIds'), { status: 400 });
});

test('oui ou non', () => {
  assert.strictEqual(v.requireBoolean(false, 'summary'), false);
  assert.throws(() => v.requireBoolean('oui', 'summary'), { status: 400 });
});
