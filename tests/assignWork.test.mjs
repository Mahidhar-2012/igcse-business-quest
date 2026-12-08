// Assignments (Phase 4): completion is read from the progress students already save, never typed in by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const { itemDone, workStatus, classWork, dueLabel, sortWork, workProblem } = await import('../src/lib/assignWork.js');
const { catalogFor, CATALOG_SUBJECTS } = await import('../src/lib/assignCatalog.js');
const { SUBJECTS_META } = await import('../src/subjects.meta.js');

const course = { subs: { 'p1-motion': { done: true, stars: 2 }, 'p1-mass': { done: false } }, bosses: { p1: 2 }, exams: { 'p1-pp-motion': 40, zero: 0 } };

test('lessons, unit quizzes and papers count as done only when the progress says so', () => {
  assert.equal(itemDone({ k: 'lesson', id: 'p1-motion' }, course), true);
  assert.equal(itemDone({ k: 'lesson', id: 'p1-mass' }, course), false);
  assert.equal(itemDone({ k: 'unit', id: 'p1' }, course), true);
  assert.equal(itemDone({ k: 'unit', id: 'p2' }, course), false);
  assert.equal(itemDone({ k: 'paper', id: 'p1-pp-motion' }, course), true);
  assert.equal(itemDone({ k: 'paper', id: 'zero' }, course), false);
  assert.equal(itemDone({ k: 'lesson', id: 'gp-q1' }, { done: ['gp-q1'] }), true, 'GP and English keep a done list');
  assert.equal(itemDone({ k: 'lesson', id: 'p1-motion' }, null), false, 'no progress shared yet');
});

const A = { due: '2026-12-10', items: [{ k: 'lesson', id: 'p1-motion' }, { k: 'unit', id: 'p1' }, { k: 'lesson', id: 'p1-mass' }] };

test('a student is complete, in progress or not started, and overdue only after the due day', () => {
  assert.deepEqual(workStatus(A, course, '2026-12-10'), { done: 2, total: 3, complete: false, started: true, overdue: false });
  assert.equal(workStatus(A, course, '2026-12-11').overdue, true);
  assert.equal(workStatus(A, null, '2026-12-11').started, false);
  const all = { ...course, subs: { ...course.subs, 'p1-mass': { done: true } } };
  assert.deepEqual(workStatus(A, all, '2026-12-20'), { done: 3, total: 3, complete: true, started: true, overdue: false });
});

test('the class view counts each group and lists who has not finished', () => {
  const students = [
    { id: 'a', name: 'Riya', progress: { ...course, subs: { ...course.subs, 'p1-mass': { done: true } } } },
    { id: 'b', name: 'Kabir', progress: course },
    { id: 'c', name: 'Meera', progress: null },
  ];
  const w = classWork(A, students, '2026-12-11');
  assert.deepEqual([w.total, w.complete, w.inProgress, w.notStarted, w.overdue], [3, 1, 1, 1, 2]);
  assert.deepEqual(w.missing.map((r) => r.student.name), ['Kabir', 'Meera']);
});

test('due dates read plainly and open work comes first', () => {
  assert.equal(dueLabel('2026-12-08', '2026-12-08'), 'Due today');
  assert.equal(dueLabel('2026-12-09', '2026-12-08'), 'Due tomorrow');
  assert.equal(dueLabel('2027-01-02', '2026-12-30'), 'Due in 3 days');
  assert.equal(dueLabel('2026-12-04', '2026-12-08'), 'Due 4 days ago');
  const sorted = sortWork([{ id: 'old', due: '2026-12-01' }, { id: 'later', due: '2026-12-20' }, { id: 'soon', due: '2026-12-09' }, { id: 'older', due: '2026-11-20' }], '2026-12-08');
  assert.deepEqual(sorted.map((a) => a.id), ['soon', 'later', 'old', 'older']);
});

test('the set-work form refuses what the security rules would refuse', () => {
  const ok = { title: 'Motion homework', note: '', due: '2026-12-12', items: [{ k: 'lesson', id: 'x', title: 'X' }] };
  assert.equal(workProblem(ok), '');
  assert.match(workProblem({ ...ok, title: 'x' }), /title/);
  assert.match(workProblem({ ...ok, due: '' }), /due date/);
  assert.match(workProblem({ ...ok, items: [] }), /at least one/);
  assert.match(workProblem({ ...ok, items: Array(31).fill(ok.items[0]) }), /at most 30/);
  assert.match(workProblem({ ...ok, note: 'n'.repeat(501) }), /note/);
});

test('every subject offers assignable work, with everything listed once', async () => {
  for (const s of SUBJECTS_META) {
    assert.ok(CATALOG_SUBJECTS.includes(s.id), `${s.id} has no catalog`);
    const c = await catalogFor(s.id);
    // course subjects count lessons; GP and English count everything a student can finish
    const counted = c.filter((i) => i.k === 'lesson' || (s.kind === 'notes' && i.k === 'paper')).length;
    assert.equal(counted, s.total, `${s.id}: matches the subject total`);
    assert.equal(new Set(c.map((i) => `${i.k}:${i.id}`)).size, c.length, `${s.id}: no duplicates`);
    assert.ok(c.every((i) => i.id && i.title && i.group), `${s.id}: every item has an id, title and group`);
  }
});
