// Question quality bar (Cambridge-style practice). A subject is listed here once it meets the bar, so it can't slip back:
//   - every lesson has at least 6 questions, and at least one written, mark-schemed exam question
//   - no multiple-choice question gives its answer away by being clearly the longest option
//   - no two questions in a subject share the same wording (gap-fills are compared by their sentence)
import { test } from 'node:test';
import assert from 'node:assert/strict';

const SUBJECTS = {
  chemistry: '../src/chemistry/data/index.js',
  economics: '../src/economics/data/index.js',
  biology: '../src/biology/data/index.js',
  physics: '../src/physics/data/index.js',
  cs: '../src/cs/data/index.js',
  maths: '../src/maths/data/index.js',
  addmaths: '../src/addmaths/data/index.js',
};
const stem = (q) => String(q.q || '').trim().toLowerCase();

for (const [name, path] of Object.entries(SUBJECTS)) {
  test(`${name}: every lesson meets the question quality bar`, async () => {
    const m = await import(path);
    const seen = new Map();
    for (const u of m.units) {
      for (const l of u.submodules) {
        const qs = [...l.cards.flatMap((c) => c.tests), ...(l.challenges || [])];
        assert.ok(qs.length >= 6, `${l.id}: only ${qs.length} questions`);
        assert.ok(qs.some((q) => q.type === 'short'), `${l.id}: no written exam question`);
        for (const q of qs) {
          if (q.type === 'mcq') {
            const L = q.options.map((o) => o.text.length);
            const others = L.filter((_, i) => i !== q.answer);
            assert.ok(L[q.answer] <= Math.max(...others) * 1.15, `${l.id}: answer is clearly the longest option in "${q.q}"`);
          }
          // a gap-fill is identified by its sentence, since many share an instruction such as "Fill in the gaps."
          const s = q.type === 'cloze' ? `${stem(q)}|${String(q.text || '').toLowerCase()}` : stem(q);
          if (s && !s.startsWith('match ') && !s.startsWith('select all')) {
            assert.ok(!seen.has(s), `${l.id}: same wording as ${seen.get(s)}: "${q.q}"`);
            seen.set(s, l.id);
          }
        }
      }
    }
  });
}
