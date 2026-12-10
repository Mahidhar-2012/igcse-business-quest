// English practice papers: well formed, in the marking bank, and band marking can never be inflated.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const { ENGLISH_PAPERS, ENGLISH_MARKED, paperTotal } = await import('../src/english/data/papers.js');
const { levelProblems, levelScore } = await import('../src/exam/structured.js');
const { applyResult, questionText, answerText, standInMarker } = await import('../src/exam/aiMarking.js');
const { STRUCTURED_BANK } = await import('../src/exam/bank.js');

test('every paper has six exercises in order, with sound mark schemes', () => {
  for (const paper of ENGLISH_PAPERS) {
    assert.deepEqual(paper.exercises.map((e) => e.no), [1, 2, 3, 4, 5, 6], paper.id);
    assert.equal(paperTotal(paper), 65, paper.id);
    for (const ex of paper.exercises) {
      for (const p of ex.parts) {
        if (p.levels) assert.deepEqual(levelProblems(ex.id, p), []);
        else assert.ok(p.scheme.length >= p.marks, `${ex.id} ${p.label}: fewer scheme lines than marks`);
        if (ex.kind === 'match') assert.match(p.key, /^[A-D]$/, `${ex.id} ${p.label}`);
      }
      if (ex.kind === 'match') {
        const used = new Set(ex.parts.map((p) => p.key));
        assert.equal(used.size, 4, `${ex.id}: every person should be an answer at least once`);
      }
    }
  }
});

test('every AI-marked exercise is in the marking bank, with its text, and matching is not', () => {
  for (const q of ENGLISH_MARKED) {
    assert.ok(STRUCTURED_BANK[q.id], q.id);
    assert.equal(STRUCTURED_BANK[q.id].subject, 'english');
  }
  assert.ok(!STRUCTURED_BANK['en-pa-e2'] && !STRUCTURED_BANK['en-pb-e2']);
  assert.match(STRUCTURED_BANK['en-pa-e1'].stem, /Priya Raman/);
});

test('the prompt shows the bands, the content points and the word count', () => {
  const sum = ENGLISH_MARKED.find((q) => q.id === 'en-pa-e4');
  const t = questionText(sum);
  assert.match(t, /Marked by LEVELS/);
  assert.match(t, /Content \(out of 4\):/);
  assert.match(t, /5-6: Points expressed in own words/);
  assert.match(t, /Content points the answer should cover/);
  assert.match(answerText(sum, { 4: 'one two three' }), /PART 4 \(3 words\): one two three/);
});

test('band marks are clamped to each level and to the part', () => {
  const email = ENGLISH_MARKED.find((q) => q.id === 'en-pa-e5');
  const r = applyResult(email, { readable: true, overall_feedback: 'ok', parts: [
    { label: '5', transcript: '', awarded: [], level_marks: [{ name: 'Content', band: '5-6', mark: 40 }, { name: 'language', band: '4-6', mark: 5 }], feedback: 'Good.', unreadable: false },
  ] });
  assert.equal(r.parts[0].got, 11); // content capped at 6, language 5 (name matched case-insensitively)
  assert.equal(r.total, 15);
  const none = applyResult(email, { readable: true, overall_feedback: '', parts: [{ label: '5', transcript: '', awarded: [3], level_marks: [], feedback: '', unreadable: false }] });
  assert.equal(none.parts[0].got, 0, 'scheme lines never score a band-marked part');
  assert.equal(levelScore(email.parts[0], { Content: -3, Language: 9.4 }), 9);
});

test('the stand-in marks writing by length only, and says so', () => {
  const email = ENGLISH_MARKED.find((q) => q.id === 'en-pb-e5');
  const ai = standInMarker(email, { 5: 'word '.repeat(150) });
  const r = applyResult(email, ai);
  assert.ok(r.got > 0 && r.got < 15);
  assert.match(ai.overall_feedback, /stand-in/);
});
