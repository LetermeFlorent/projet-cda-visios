const test = require('node:test');
const assert = require('node:assert');
const v = require('../src/validation');

// Tests des contrôles de src/validation.js : une donnée mauvaise donne une erreur 400.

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
  assert.strictEqual(v.requireOneOf('admin', ['admin', 'trainer'], 'role'), 'admin');
  assert.throws(() => v.requireOneOf('chef', ['admin', 'trainer'], 'role'), { status: 400 });
});
