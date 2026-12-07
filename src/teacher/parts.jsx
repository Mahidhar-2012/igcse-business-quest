import { Radio } from 'lucide-react';
import { describeActivity, ago } from '../lib/classActivity.js';

export const NOT_ENOUGH = 'Not enough data yet';

/** One headline figure. `value` null shows "Not enough data yet" instead of a made-up number. */
export function Stat({ label, value, hint, tone = 'default' }) {
  const color = tone === 'good' ? 'text-emerald-700' : tone === 'warn' ? 'text-amber-700' : 'text-slate-800';
  return (
    <div className="card p-3">
      <p className="text-xs font-extrabold uppercase tracking-wide text-slate-500">{label}</p>
      {value === null || value === undefined
        ? <p className="mt-1 text-sm font-bold text-slate-400">{NOT_ENOUGH}</p>
        : <p className={`mt-0.5 font-display text-2xl font-black ${color}`}>{value}</p>}
      {hint && <p className="text-xs font-semibold text-slate-500">{hint}</p>}
    </div>
  );
}

export const LiveBadge = () => (
  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-black text-emerald-700" title="Updates by itself as students study">
    <Radio className="h-3 w-3" aria-hidden /> Live
  </span>
);

export function ActiveDot({ student, now }) {
  if (student.active) return <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-700"><span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden /> Active now</span>;
  if (student.activeAt) return <span className="text-xs font-semibold text-slate-500">Active {ago(student.activeAt, now)}</span>;
  return <span className="text-xs font-semibold text-slate-400">Not signed in since joining</span>;
}

export function Bar({ pct }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-brand" style={{ width: `${Math.max(0, Math.min(100, pct || 0))}%` }} />
    </div>
  );
}

/** Recent activity list. Each item: { t, k, ..., student?, roomName?, studentId?, roomId? } */
export function ActivityFeed({ items, now, showStudent = true, empty = 'No activity yet. Events appear here as students study.' }) {
  if (!items.length) return <p className="text-sm font-semibold text-slate-500">{empty}</p>;
  return (
    <ul className="space-y-2">
      {items.map((e, i) => (
        <li key={`${e.studentId || ''}-${e.t}-${i}`} className="text-sm font-semibold text-slate-600">
          {showStudent && (e.roomId && e.studentId
            ? <a href={`#/teacher/class/${e.roomId}/student/${e.studentId}`} className="font-extrabold text-slate-800 hover:underline">{e.student}</a>
            : <b className="text-slate-800">{e.student}</b>)}{' '}
          {describeActivity(e)}
          <span className="block text-xs text-slate-400">{ago(e.t, now)}{showStudent && e.roomName ? ` · ${e.roomName}` : ''}</span>
        </li>
      ))}
    </ul>
  );
}
