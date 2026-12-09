import { Shuffle, Target } from 'lucide-react';
import { PRACTICE_N } from '../lib/practice.js';

/**
 * Practice on demand, shown above the unit map: a mixed set from the lessons already done, and a set aimed at the
 * weakest lessons. Questions only, no notes, so a student can practise as often as they like.
 */
export default function PracticePanel({ doneCount, weakTitles, onMixed, onWeak }) {
  return (
    <section className="mx-auto mb-2 mt-4 grid max-w-4xl gap-3 px-4 sm:grid-cols-2" aria-label="Practice">
      <button type="button" onClick={onMixed} className="card flex items-center gap-3 p-4 text-left transition hover:-translate-y-0.5">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-sky-100 text-sky-700"><Shuffle className="h-6 w-6" aria-hidden /></span>
        <span className="min-w-0">
          <span className="block font-extrabold">Mixed practice</span>
          <span className="block text-xs font-bold text-slate-500">
            {PRACTICE_N} questions, mixed from {doneCount ? `your ${doneCount} finished lesson${doneCount === 1 ? '' : 's'}` : 'the first lessons'}. New and missed questions come first.
          </span>
        </span>
      </button>
      <button
        type="button"
        onClick={onWeak}
        disabled={!weakTitles.length}
        className="card flex items-center gap-3 p-4 text-left transition enabled:hover:-translate-y-0.5 disabled:opacity-60"
      >
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-rose-100 text-rose-700"><Target className="h-6 w-6" aria-hidden /></span>
        <span className="min-w-0">
          <span className="block font-extrabold">Fix weak spots</span>
          <span className="block truncate text-xs font-bold text-slate-500">
            {weakTitles.length ? `${PRACTICE_N} questions on ${weakTitles.slice(0, 2).join(', ')}${weakTitles.length > 2 ? '…' : ''}` : 'Opens once a few answers show which lessons need work.'}
          </span>
        </span>
      </button>
    </section>
  );
}
