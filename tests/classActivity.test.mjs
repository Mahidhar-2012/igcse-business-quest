// Live classroom dashboard helpers (Phase 3): what is shared, how activity is detected, and the class figures.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const {
  shareable, activityBetween, addActivity, describeActivity, isActiveNow, studentView, classStats, recentActivity, ago, ACTIVE_WINDOW_MS,
} = await import('../src/lib/classActivity.js');

const base = {
  xp: 40, streak: 2, lastDay: '2026-12-07', sound: true, openAll: false,
  subs: { 'p1-measure': { done: true, stars: 2 } },
  acc: { 'p1-measure': { r: 4, w: 1, t: 'Measurements & vectors' } },
  exams: {}, bosses: {}, mistakes: ['q1'], srs: { q1: { box: 1, due: '2026-12-08' } },
};

test('the private review schedule and settings are never shared', () => {
  const s = shareable(base);
  assert.equal(s.srs, undefined);
  assert.equal(s.sound, undefined);
  assert.equal(s.openAll, undefined);
  assert.equal(s.xp, 40);
  assert.deepEqual(s.mistakes, ['q1']);
  assert.deepEqual(shareable(null), {});
});

test('the first shared copy is a baseline: no invented "just now" history', () => {
  assert.deepEqual(activityBetween(null, shareable(base), 1000), []);
});

test('finishing a lesson, improving stars, a paper score and new answers are each reported once', () => {
  const prev = shareable(base);
  const next = shareable({
    ...base,
    subs: { 'p1-measure': { done: true, stars: 3 }, 'p1-motion': { done: true, stars: 2 } },
    acc: { 'p1-measure': { r: 4, w: 1, t: 'Measurements & vectors' }, 'p1-motion': { r: 5, w: 1, t: 'Motion' } },
    exams: { 'phys-p2-2024': 72 },
  });
  const ev = activityBetween(prev, next, 5000);
  const kinds = ev.map((e) => `${e.k}:${e.id || ''}`).sort();
  assert.deepEqual(kinds, ['answers:', 'exam:phys-p2-2024', 'lesson:p1-measure', 'lesson:p1-motion']);
  assert.equal(ev.find((e) => e.id === 'p1-motion').title, 'Motion');
  assert.deepEqual(ev.find((e) => e.k === 'answers'), { t: 5000, k: 'answers', n: 6, right: 5 });
  assert.deepEqual(activityBetween(next, next, 6000), [], 'nothing new, nothing reported');
});

test('a lower paper score or unchanged stars is not reported as progress', () => {
  const prev = shareable({ ...base, exams: { p: 80 } });
  const next = shareable({ ...base, exams: { p: 60 } });
  assert.deepEqual(activityBetween(prev, next), []);
});

test('activity reads as a plain sentence', () => {
  assert.equal(describeActivity({ k: 'lesson', title: 'Motion', stars: 2 }), 'completed the lesson “Motion” (2★)');
  assert.equal(describeActivity({ k: 'exam', id: 'phys-p2-2024', pct: 72 }), 'scored 72% on Phys P2 2024');
  assert.equal(describeActivity({ k: 'answers', n: 1, right: 0 }), 'answered 1 question (0 right first time)');
});

test('"active now" means activity within the last few minutes', () => {
  const now = 10_000_000;
  assert.equal(isActiveNow(now - 60_000, now), true);
  assert.equal(isActiveNow(now - ACTIVE_WINDOW_MS - 1, now), false);
  assert.equal(isActiveNow(0, now), false);
  assert.equal(ago(now - 30_000, now), 'just now');
  assert.equal(ago(now - 5 * 60_000, now), '5 min ago');
});

test('class figures use only students with real data, and say "no data" rather than guessing', () => {
  const now = 10_000_000;
  const empty = studentView({ id: 'a', name: 'New', progress: null, activity: [], activeAt: 0 }, 'physics', '2026-12-07', now);
  assert.equal(empty.summary.started, false);
  assert.equal(empty.summary.accuracy, null);
  assert.deepEqual(empty.flags, []);
  assert.deepEqual(classStats([empty]), { total: 1, started: 0, activeNow: 0, avgProgress: null, avgAccuracy: null, needSupport: 0 });

  const busy = studentView({ id: 'b', name: 'Riya', progress: shareable(base), activity: [], activeAt: now - 1000 }, 'physics', '2026-12-07', now);
  assert.equal(busy.active, true);
  assert.equal(busy.summary.done, 1);
  assert.equal(busy.summary.total, 26);
  assert.equal(busy.summary.accuracy, 80);
  const stats = classStats([empty, busy]);
  assert.equal(stats.started, 1);
  assert.equal(stats.avgProgress, Math.round(100 / 26));
  assert.equal(stats.avgAccuracy, 80);
  assert.equal(stats.activeNow, 1);
});

test('recent activity across classrooms is newest first and names the student and classroom', () => {
  const rooms = [
    { id: 'r1', name: 'Physics 10A', students: [{ id: 's1', name: 'Riya', activity: [{ t: 3, k: 'answers', n: 2, right: 2 }, { t: 1, k: 'lesson', id: 'x', title: 'X' }] }] },
    { id: 'r2', name: 'Physics 10B', students: [{ id: 's2', name: 'Kabir', activity: [{ t: 2, k: 'exam', id: 'p', pct: 50 }] }] },
  ];
  const feed = recentActivity(rooms, 2);
  assert.deepEqual(feed.map((e) => [e.student, e.roomName, e.t]), [['Riya', 'Physics 10A', 3], ['Kabir', 'Physics 10B', 2]]);
});

test('a run of answers reads as one line; lessons and later sessions stay separate', () => {
  let list = addActivity([{ t: 1000, k: 'answers', n: 1, right: 1 }], []);
  list = addActivity([{ t: 2000, k: 'answers', n: 1, right: 0 }], list);
  assert.deepEqual(list, [{ t: 2000, k: 'answers', n: 2, right: 1 }]);
  list = addActivity([{ t: 3000, k: 'lesson', id: 'x', title: 'X', stars: 3 }, { t: 3000, k: 'answers', n: 1, right: 1 }], list);
  assert.deepEqual(list.map((e) => e.k), ['lesson', 'answers'], 'the final answer joins the run, the lesson goes on top');
  assert.equal(list[1].n, 3);
  list = addActivity([{ t: 3000 + 60 * 60 * 1000, k: 'answers', n: 1, right: 1 }], list);
  assert.equal(list.length, 3, 'a new session an hour later starts a new line');
  assert.equal(addActivity(Array.from({ length: 30 }, (_, i) => ({ t: i, k: 'exam', id: `p${i}`, pct: 50 })), []).length, 20);
});

test('structured questions show by title in the activity feed; the set itself is not repeated', async () => {
  const { activityBetween, describeActivity } = await import('../src/lib/classActivity.js');
  const ev = activityBetween({ exams: {} }, { exams: { 'p1s-cyclist': 63, 'p1-sq': 63 } }, 1000);
  assert.equal(ev.length, 1);
  assert.match(describeActivity(ev[0]), /structured question “A cyclist’s journey”/);
});
