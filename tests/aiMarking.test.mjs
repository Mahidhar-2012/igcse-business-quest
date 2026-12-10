// AI marking: the model's reply is checked and scored here, never trusted as-is.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const { applyResult, questionText, answerText, standInMarker, RESULT_SCHEMA } = await import('../src/exam/aiMarking.js');
const { unit1Structured } = await import('../src/physics/data/structured.js');
const cyc = unit1Structured.find((q) => q.id === 'p1s-cyclist');

test('the prompt numbers every scheme line and carries accept, reject and ecf', () => {
  const t = questionText(cyc);
  assert.match(t, /PART \(b\) \[3 marks\]/);
  assert.match(t, /3\. A1 130\.5 m \| also accept: 130 m; 131 m/);
  assert.match(t, /error carried forward allowed from part \(b\)/);
  assert.match(t, /do not accept: the line goes down/);
  assert.match(answerText(cyc, { '(a)': '1.5 m/s2' }, 2), /2 photos above[\s\S]*PART \(a\): 1\.5 m\/s2/);
});

test('a good reply is scored with the same rules as self-marking', () => {
  const r = applyResult(cyc, { readable: true, overall_feedback: 'ok', parts: [
    { label: '(a)', transcript: '9/6 = 1.5', awarded: [2], feedback: '', unreadable: false },
    { label: '(b)', transcript: '...', awarded: [1], feedback: '', unreadable: false },
    { label: '(c)', transcript: '', awarded: [], feedback: '', unreadable: false },
    { label: '(d)', transcript: 'steeper', awarded: [1], feedback: '', unreadable: false },
  ] });
  assert.deepEqual(r.parts.map((p) => p.got), [2, 1, 0, 1]);
  assert.equal(r.got, 4);
  assert.equal(r.pct, 50);
  assert.equal(r.needsReview, false);
});

test('a malformed or dishonest reply cannot inflate the score', () => {
  const r = applyResult(cyc, { readable: true, parts: [
    { label: '(a)', awarded: [1, 1, 2, 2, 9, -1, 1.5], unreadable: false },
    { label: '(z)', awarded: [1], unreadable: false },
    { label: '(b)', awarded: [1, 2, 3], unreadable: true },
  ] });
  assert.deepEqual(r.parts[0].ticks, [0, 1]);
  assert.equal(r.parts[0].got, 2);
  assert.equal(r.parts[1].got, 0, 'unreadable parts score nothing');
  assert.equal(r.parts[2].feedback, 'This part was not marked.');
  assert.equal(r.needsReview, true);
  assert.ok(r.got <= r.total);
});

test('labels without brackets are matched; unreadable photos need a teacher', () => {
  const r = applyResult(cyc, { readable: false, parts: [{ label: 'a', awarded: [2], unreadable: false }] });
  assert.equal(r.parts[0].got, 0);
  assert.equal(r.readable, false);
  assert.equal(r.needsReview, true);
  const r2 = applyResult(cyc, { readable: true, parts: [{ label: 'a', awarded: [2], unreadable: false }] });
  assert.equal(r2.parts[0].got, 2);
});

test('the stand-in marks typed answers and never pretends to read photos', () => {
  const r = applyResult(cyc, standInMarker(cyc, { '(a)': 'a = 9/6 = 1.5 m/s²', '(b)': '130 m', '(d)': 'the gradient of the last section is steeper' }));
  assert.deepEqual(r.parts.map((p) => p.got), [2, 3, 0, 1]);
  const photo = applyResult(cyc, standInMarker(cyc, {}, 2));
  assert.equal(photo.got, 0);
  assert.equal(photo.needsReview, true);
});

test('the output schema requires every field the server reads', () => {
  assert.deepEqual(RESULT_SCHEMA.required, ['readable', 'parts', 'overall_feedback']);
  assert.deepEqual(RESULT_SCHEMA.properties.parts.items.required, ['label', 'transcript', 'awarded', 'level_marks', 'feedback', 'unreadable']);
});
