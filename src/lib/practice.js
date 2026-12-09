// Practice sets built from the questions a subject already has. Pure functions, so they are easy to test.
// The rule: questions the student has never answered come first, then ones they got wrong or know least well,
// and topics are interleaved (mixed) because switching between topics helps memory more than doing one at a time.
import { weakLessons } from './srs.js';

export const PRACTICE_N = 10;

const shuffle = (arr, rand = Math.random) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

/** How much a question needs practice: never seen 0, wrong last time 1, then by its review box (higher = known better). */
const need = (qid, srs) => {
  const e = srs?.[qid];
  if (!e) return 0;
  return 1 + (e.box || 0);
};

/**
 * Picks up to n question ids from the given lessons, the least-known first, one lesson at a time in turn.
 * `idsOf(sub)` lists a lesson's question ids; `srs` is the saved review schedule.
 */
export function pickPractice(subs, idsOf, srs = {}, n = PRACTICE_N, rand = Math.random) {
  const lanes = subs
    .map((sub) => shuffle(idsOf(sub), rand).sort((a, b) => need(a, srs) - need(b, srs)))
    .filter((l) => l.length);
  const out = [];
  for (let round = 0; out.length < n && lanes.some((l) => l.length > round); round++) {
    for (const lane of shuffle(lanes, rand)) {
      if (out.length >= n) break;
      if (lane[round]) out.push(lane[round]);
    }
  }
  return out;
}

/** Lessons the student has finished; if none yet, the lessons they can open. */
export function practisedLessons(units, state, isSubUnlocked) {
  const done = units.flatMap((u) => u.submodules).filter((s) => state.subs?.[s.id]?.done);
  if (done.length) return done;
  const open = units.flatMap((u) => u.submodules.filter((_, i) => (isSubUnlocked ? isSubUnlocked(u, i) : i === 0)));
  return open.slice(0, 3);
}

/** Lessons where first-try accuracy is lowest, as lesson objects (needs a few answers first). */
export function weakSubs(units, state) {
  const byId = new Map(units.flatMap((u) => u.submodules).map((s) => [s.id, s]));
  return weakLessons(state.acc || {}).map((w) => byId.get(w.id)).filter(Boolean);
}
