// Pure helpers for the live classroom dashboard (Phase 3). No Firebase, so they are unit tested directly.
import { summarise, supportFlags } from './insights.js';
import { SUBJECTS_META } from '../subjects.meta.js';
import { STRUCTURED_BANK } from '../exam/bank.js';

const TOTAL = Object.fromEntries(SUBJECTS_META.map((s) => [s.id, s.total || 0]));

/** "Active now" means the student did something in the app within this window. */
export const ACTIVE_WINDOW_MS = 5 * 60 * 1000;
export const isActiveNow = (activeAt, now = Date.now()) => !!activeAt && now - activeAt < ACTIVE_WINDOW_MS && now - activeAt > -60000;

/** What a teacher may see of the saved state: everything except settings and the private review schedule. */
export function shareable(state) {
  if (!state || typeof state !== 'object') return {};
  const { srs, sound, openAll, ...rest } = state; // eslint-disable-line no-unused-vars
  return rest;
}

const answers = (d) => Object.values(d?.acc || {}).reduce((n, a) => n + (a.r || 0) + (a.w || 0), 0);
const rights = (d) => Object.values(d?.acc || {}).reduce((n, a) => n + (a.r || 0), 0);

/**
 * Activity between the last shared copy and this one. The first copy is a baseline: nothing is reported for it, so
 * a student's history does not appear as a burst of "just now" events.
 */
export function activityBetween(prev, next, now = Date.now()) {
  if (!prev || !next) return [];
  const out = [];
  const titleOf = (id) => next.acc?.[id]?.t || prev.acc?.[id]?.t || id;
  for (const [id, s] of Object.entries(next.subs || {})) {
    const before = prev.subs?.[id];
    if (s?.done && (!before?.done || (s.stars || 0) > (before.stars || 0))) {
      out.push({ t: now, k: 'lesson', id, title: titleOf(id), stars: s.stars || 0 });
    }
  }
  for (const [id, pct] of Object.entries(next.exams || {})) {
    if (/-sq$/.test(id)) continue; // a structured-question set: the question's own event says which one
    if ((prev.exams?.[id] ?? -1) < pct) out.push({ t: now, k: 'exam', id, pct, ...(STRUCTURED_BANK[id] ? { title: STRUCTURED_BANK[id].title } : {}) });
  }
  for (const [id, stars] of Object.entries(next.bosses || {})) {
    if ((prev.bosses?.[id] || 0) < stars) out.push({ t: now, k: 'unit', id, stars });
  }
  const n = answers(next) - answers(prev);
  if (n > 0) out.push({ t: now, k: 'answers', n, right: Math.max(0, rights(next) - rights(prev)) });
  return out;
}

/** Ten quick answers read as one line, not ten: answer events within this window are merged. */
export const MERGE_ANSWERS_MS = 15 * 60 * 1000;

/** New events added in front of the saved list (newest first), merging a run of answers into the latest one. */
export function addActivity(fresh, list, max = 20) {
  const out = [...(list || [])];
  for (const e of [...fresh].reverse()) {
    const top = out[0];
    if (e.k === 'answers' && top?.k === 'answers' && e.t - top.t < MERGE_ANSWERS_MS) {
      out[0] = { ...top, t: e.t, n: top.n + e.n, right: top.right + e.right };
    } else out.unshift(e);
  }
  return out.slice(0, max);
}

export const pretty = (id) => String(id).replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

/** A plain sentence for one activity event, for the teacher. */
export function describeActivity(e) {
  if (e.k === 'lesson') return `completed the lesson “${e.title || pretty(e.id)}”${e.stars ? ` (${e.stars}★)` : ''}`;
  if (e.k === 'exam') return e.title ? `scored ${e.pct}% on the structured question “${e.title}”` : `scored ${e.pct}% on ${pretty(e.id)}`;
  if (e.k === 'unit') return `finished the unit quiz ${pretty(e.id)} (${e.stars}★)`;
  if (e.k === 'answers') return `answered ${e.n} question${e.n === 1 ? '' : 's'} (${e.right} right first time)`;
  return 'was active';
}

/** "just now", "5 min ago", "3 h ago", "2 d ago". */
export function ago(ms, now = Date.now()) {
  if (!ms) return '';
  const m = Math.max(0, Math.floor((now - ms) / 60000));
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  if (m < 1440) return `${Math.round(m / 60)} h ago`;
  return `${Math.round(m / 1440)} d ago`;
}

/** Everything a dashboard shows for one roster entry in a classroom of `subject`. */
export function studentView(member, subject, today, now = Date.now()) {
  const s = summarise(member.progress, TOTAL[subject] || 0);
  return {
    ...member,
    summary: s,
    flags: supportFlags(s, today),
    active: isActiveNow(member.activeAt, now),
  };
}

/** Classroom (or whole-workspace) figures from a list of studentView results. Averages use only real data. */
export function classStats(students) {
  const started = students.filter((s) => s.summary.started);
  const withAcc = students.filter((s) => s.summary.accuracy !== null);
  const avg = (xs) => (xs.length ? Math.round(xs.reduce((n, x) => n + x, 0) / xs.length) : null);
  return {
    total: students.length,
    started: started.length,
    activeNow: students.filter((s) => s.active).length,
    avgProgress: avg(started.map((s) => s.summary.pctDone)),
    avgAccuracy: avg(withAcc.map((s) => s.summary.accuracy)),
    needSupport: students.filter((s) => s.flags.length).length,
  };
}

/** Recent events across students, newest first: [{ ...event, student, studentId, roomId, roomName }]. */
export function recentActivity(rooms, limit = 15) {
  const out = [];
  for (const r of rooms) {
    for (const s of r.students) {
      for (const e of s.activity || []) out.push({ ...e, student: s.name || 'A student', studentId: s.id, roomId: r.id, roomName: r.name });
    }
  }
  return out.sort((a, b) => b.t - a.t).slice(0, limit);
}
