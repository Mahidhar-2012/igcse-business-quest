// Password rules for student and teacher accounts.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const { checkPassword, passwordOk, newPasswordProblem, PASSWORD_RULES } = await import('../src/lib/password.js');

test('a password that meets every rule is accepted', () => {
  for (const p of ['Physics#2026', 'Aa1!aaaa', 'Newton-rocks9', 'Q9{zzzzz}']) assert.ok(passwordOk(p), p);
});

test('each rule on its own is enforced', () => {
  const failing = {
    length: 'Ab1!xyz', // 7 characters
    upper: 'physics#2026',
    lower: 'PHYSICS#2026',
    digit: 'Physics#rocks',
    symbol: 'Physics2026',
  };
  for (const [rule, p] of Object.entries(failing)) {
    assert.equal(passwordOk(p), false, `${rule}: ${p}`);
    const r = checkPassword(p).find((x) => x.id === rule);
    assert.equal(r.ok, false, `${rule} should be the failing rule for ${p}`);
    assert.ok(checkPassword(p).filter((x) => x.id !== rule).every((x) => x.ok), `only ${rule} fails for ${p}`);
  }
});

test('only characters Firebase counts as special satisfy the symbol rule', () => {
  assert.equal(passwordOk('Physics 2026'), false, 'a space is not a symbol');
  assert.equal(passwordOk('Physics2026é'), false, 'an accented letter is not a symbol');
  assert.equal(passwordOk('Physics2026+'), false, '+ is not on Firebase\'s list');
  assert.equal(passwordOk('Physics2026='), false, '= is not on Firebase\'s list');
  // Firebase's allowedNonAlphanumericCharacters, exactly as its password policy reports them
  for (const c of ['^', '$', '*', '.', '[', ']', '{', '}', '(', ')', '?', '"', '!', '@', '#', '%', '&', '/', '\\', ',', '>', '<', "'", ':', ';', '|', '_', '~', '`', '-']) {
    assert.ok(passwordOk(`Physics2026${c}`), c);
  }
});

test('the checklist lists every rule, in order, with an empty password failing all of them', () => {
  const list = checkPassword('');
  assert.deepEqual(list.map((r) => r.id), PASSWORD_RULES.map((r) => r.id));
  assert.ok(list.every((r) => !r.ok));
});

test('confirmation must match, and rules are checked first', () => {
  assert.match(newPasswordProblem('weak', 'weak'), /requirements/);
  assert.match(newPasswordProblem('Physics#2026', 'Physics#2025'), /do not match/);
  assert.equal(newPasswordProblem('Physics#2026', 'Physics#2026'), '');
});
