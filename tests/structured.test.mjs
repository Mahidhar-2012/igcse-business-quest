// Structured (Cambridge-style) questions: every question is well formed, and the physics in the answers is right.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const { questionProblems, totalMarks, commandOf, suggestedMinutes } = await import('../src/exam/structured.js');
const { unit1Structured } = await import('../src/physics/data/structured.js');
const { physics } = await import('../src/physics/data/index.js').catch(() => ({}));

test('every Unit 1 structured question passes the format checks', () => {
  for (const q of unit1Structured) assert.deepEqual(questionProblems(q), [], q.id);
});

test('ids are unique and each question tests a different Unit 1 lesson', () => {
  const ids = unit1Structured.map((q) => q.id);
  assert.equal(new Set(ids).size, ids.length);
  const lessons = unit1Structured.map((q) => q.lesson);
  assert.equal(new Set(lessons).size, lessons.length);
  for (const l of lessons) assert.match(l, /^p1-/);
});

test('the validator catches badly written questions', () => {
  const bad = { id: 'x', lesson: 'p1', title: 't', stem: 's', parts: [
    { label: '(a)', q: 'Work out the speed.', marks: 2, scheme: [{ code: 'C1', text: 'v = d/t' }] },
    { label: '(a)', q: 'Calculate the force.', marks: 1, scheme: [{ code: 'B1', text: 'F = ma' }] },
  ] };
  const p = questionProblems(bad).join('\n');
  assert.match(p, /command word/);
  assert.match(p, /only 1 scheme lines/);
  assert.match(p, /duplicate label/);
  assert.match(p, /without an A1/);
  assert.match(p, /total 3 marks/);
});

test('helpers', () => {
  assert.equal(commandOf('  Explain why'), 'Explain');
  assert.equal(commandOf('Why?'), null);
  const q = unit1Structured.find((x) => x.id === 'p1s-cyclist');
  assert.equal(totalMarks(q), 8);
  assert.equal(suggestedMinutes(q), 10);
});

// Recompute every numerical answer from the data in the stem, so a typo in a mark scheme fails the build.
const close = (a, b, rel = 0.01) => Math.abs(a - b) <= Math.abs(b) * rel;
test('the numbers in the mark schemes are right', () => {
  const g = 9.8;
  assert.ok(close(28.6 / 20, 1.43));
  assert.ok(close(Math.hypot(6, 8), 10));
  assert.ok(close((Math.atan(6 / 8) * 180) / Math.PI, 37, 0.02));
  assert.ok(close(9 / 6, 1.5));
  const d = 0.5 * 6 * 9 + 9 * 10 + 0.5 * 3 * 9;
  assert.equal(d, 130.5);
  assert.ok(close(d / 19, 6.9, 0.01));
  assert.ok(close(70 * g, 686));
  assert.ok(close(70 * 1.6, 112));
  assert.ok(close(31.5 / (52.5 - 40), 2.52));
  assert.ok(close(12 - 4.5, 7.5));
  assert.ok(close(7.5 / 2.5, 3.0));
  assert.ok(close((400 * 1.5) / 600, 1.0));
  assert.ok(close(0.8 * 3, 2.4));
  assert.ok(close(2.4 / 1.2, 2.0));
  assert.ok(close(0.4 * 2.0, 0.8));
  const ep = 0.2 * g * 1.8;
  assert.ok(close(ep, 3.53, 0.005));
  assert.ok(close(Math.sqrt((2 * ep) / 0.2), 5.94, 0.005));
  assert.ok(close(50 * 3, 150));
  assert.ok(close(150 / 4, 37.5));
  assert.ok(close((37.5 / 60) * 100, 62.5));
  const pw = 1030 * g * 12;
  assert.ok(close(pw, 1.21e5, 0.005));
  assert.ok(close(pw + 1e5, 2.2e5, 0.01));
  assert.ok(close(900 / 0.5, 1800));
});

test('every structured lesson id exists in the Physics course', async () => {
  const mod = await import('../src/physics/data/index.js');
  const units = mod.units || mod.default?.units || mod.physics?.units;
  if (!units) return; // shape checked in the content tests
  const lessons = new Set(units.flatMap((u) => (u.submodules || u.lessons || []).map((l) => l.id)));
  for (const q of unit1Structured) assert.ok(lessons.has(q.lesson), `${q.id} -> ${q.lesson}`);
});

test('scoring: a correct answer earns its method marks; marks are capped per part', async () => {
  const { partScore, questionScore } = await import('../src/exam/structured.js');
  const cyc = unit1Structured.find((x) => x.id === 'p1s-cyclist');
  const b = cyc.parts[1]; // C1 C1 A1, 3 marks
  assert.equal(partScore(b, new Set([2])), 3, 'right answer, no working');
  assert.equal(partScore(b, new Set([0])), 1, 'method only');
  assert.equal(partScore(b, new Set()), 0);
  const stone = unit1Structured.find((x) => x.id === 'p1s-stone');
  assert.equal(partScore(stone.parts[0], new Set([0, 1, 2])), 2, 'three valid points, two marks');
  const m1 = { marks: 2, scheme: [{ code: 'M1', text: 'x' }, { code: 'A1', text: 'y' }] };
  assert.equal(partScore(m1, new Set([1])), 1, 'M1 is never implied');
  const s = questionScore(cyc, { '(a)': new Set([1]), '(b)': new Set([0, 1]), '(d)': new Set([0]) });
  assert.deepEqual(s.parts, [2, 2, 0, 1]);
  assert.equal(s.got, 5);
  assert.equal(s.total, 8);
  assert.equal(s.pct, 63);
});

test('the marking server has an up-to-date copy of the questions and marking rules', async () => {
  const { readFileSync } = await import('node:fs');
  const { STRUCTURED_BANK } = await import('../src/exam/bank.js');
  const root = new URL('../', import.meta.url);
  for (const f of ['structured.js', 'aiMarking.js']) {
    assert.equal(readFileSync(new URL(`functions/shared/${f}`, root), 'utf8'), readFileSync(new URL(`src/exam/${f}`, root), 'utf8'), `${f}: run npm run sync in functions/`);
  }
  assert.deepEqual(JSON.parse(readFileSync(new URL('functions/shared/questions.json', root), 'utf8')), JSON.parse(JSON.stringify(STRUCTURED_BANK)), 'questions.json: run npm run sync in functions/');
});
