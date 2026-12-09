// Practice sets: least-known questions first, topics interleaved, and every question type has a readable answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickPractice, practisedLessons, weakSubs } from '../src/lib/practice.js';
import { answerOf } from '../src/lib/answers.js';

const subA = { id: 'a', title: 'A' };
const subB = { id: 'b', title: 'B' };
const ids = { a: ['a1', 'a2', 'a3', 'a4'], b: ['b1', 'b2', 'b3', 'b4'] };
const idsOf = (s) => ids[s.id];

test('never-answered and missed questions come before well-known ones', () => {
  const srs = { a1: { box: 5 }, a2: { box: 0 }, a3: { box: 4 } }; // a4 never answered
  const out = pickPractice([subA], idsOf, srs, 2);
  assert.deepEqual(new Set(out), new Set(['a4', 'a2']));
});

test('topics are mixed, not one lesson after another', () => {
  const out = pickPractice([subA, subB], idsOf, {}, 4);
  assert.equal(out.length, 4);
  assert.equal(out.filter((q) => q.startsWith('a')).length, 2);
  assert.notEqual(out[0][0], out[1][0], 'the first two come from different lessons');
});

test('never more questions than exist, and no repeats', () => {
  const out = pickPractice([subA, subB], idsOf, {}, 50);
  assert.equal(out.length, 8);
  assert.equal(new Set(out).size, 8);
});

test('mixed practice uses finished lessons, or the first open ones', () => {
  const units = [{ submodules: [subA, subB] }];
  assert.deepEqual(practisedLessons(units, { subs: { b: { done: true } } }), [subB]);
  assert.deepEqual(practisedLessons(units, { subs: {} }, (u, i) => i === 0), [subA]);
});

test('weak spots come from first-try accuracy', () => {
  const units = [{ submodules: [subA, subB] }];
  const state = { acc: { a: { r: 1, w: 4, t: 'A' }, b: { r: 9, w: 0, t: 'B' } } };
  assert.deepEqual(weakSubs(units, state), [subA]);
});

test('every question in every subject has an answer to show on the results screen', async () => {
  const paths = ['physics/data/index.js', 'data/syllabusData.js', 'chemistry/data/index.js', 'economics/data/index.js', 'biology/data/index.js', 'maths/data/index.js', 'addmaths/data/index.js', 'cs/data/index.js'];
  for (const p of paths) {
    const m = await import(`../src/${p}`);
    for (const [qid, { challenge }] of Object.entries(m.questionIndex)) {
      const a = answerOf(challenge);
      assert.ok(a && a.answer, `${p} ${qid}: no answer summary`);
    }
  }
});
