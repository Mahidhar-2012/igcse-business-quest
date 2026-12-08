import { ChevronLeft, AlertTriangle, TrendingUp, TrendingDown, ClipboardList, UserX } from 'lucide-react';
import { getClassroom } from '../lib/classrooms.js';
import { pretty } from '../lib/classActivity.js';
import { SUBJECT_BY_ID } from '../lib/subjects.js';
import { useAsync } from '../lib/useAsync.js';
import { Spinner, ErrorNote, Empty, fmtDate } from '../components/ui.jsx';
import { useLiveStudent, useLiveAssignments } from './live.js';
import { StudentWork } from './Assignments.jsx';
import { Stat, LiveBadge, ActiveDot, Bar, ActivityFeed, NOT_ENOUGH } from './parts.jsx';

function Lessons({ title, icon: Icon, tone, rows, empty }) {
  return (
    <section className="card p-4">
      <h2 className={`mb-2 flex items-center gap-2 font-display text-lg font-black ${tone}`}><Icon className="h-5 w-5" aria-hidden /> {title}</h2>
      {rows.length ? (
        <ul className="space-y-2">
          {rows.slice(0, 8).map((l) => (
            <li key={l.id}>
              <span className="flex justify-between gap-2 text-sm font-extrabold"><span className="truncate">{l.title}</span><span>{l.pct}%</span></span>
              <span className="block text-xs font-semibold text-slate-500">{l.r} right, {l.w} wrong first try</span>
            </li>
          ))}
        </ul>
      ) : <p className="text-sm font-semibold text-slate-500">{empty}</p>}
    </section>
  );
}

function Scores({ title, entries, fmt }) {
  return (
    <section className="card p-4">
      <h2 className="mb-2 font-display text-lg font-black">{title}</h2>
      {entries.length ? (
        <ul className="space-y-1.5">
          {entries.map(([id, v]) => <li key={id} className="flex justify-between gap-2 text-sm font-bold"><span className="truncate">{pretty(id)}</span><span>{fmt(v)}</span></li>)}
        </ul>
      ) : <p className="text-sm font-semibold text-slate-500">{NOT_ENOUGH}. None attempted so far.</p>}
    </section>
  );
}

function Body({ room, sid }) {
  const { student: s, error, now } = useLiveStudent(room, sid);
  const { assignments } = useLiveAssignments(room);
  const back = <a href={`#/teacher/class/${room.id}`} className="inline-flex items-center gap-1 text-sm font-extrabold text-slate-500 hover:text-brand-dark"><ChevronLeft className="h-4 w-4" aria-hidden /> {room.name}</a>;
  if (s === undefined && !error) return <>{back}<Spinner label="Loading the student…" /></>;
  if (s === null) return <>{back}<div className="card p-5"><Empty icon={UserX} title="Not in this classroom">This student left or was removed from {room.name}.</Empty></div></>;
  if (!s) return <>{back}<ErrorNote>{error}</ErrorNote></>;

  const sum = s.summary;
  const subjectTitle = SUBJECT_BY_ID[room.subject]?.title || '';
  const p = s.progress || {};
  const lessonsDone = Object.entries(p.subs || {}).filter(([, v]) => v?.done)
    .map(([id, v]) => ({ id, title: p.acc?.[id]?.t || pretty(id), stars: v.stars || 0 }));
  const exams = Object.entries(p.exams || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  const units = Object.entries(p.bosses || {}).filter(([, v]) => v > 0);

  return (
    <>
      {back}
      <ErrorNote>{error}</ErrorNote>
      <section className="card flex flex-wrap items-center gap-4 p-5">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-brand-soft text-2xl font-black text-brand-dark">{(s.name || '?').slice(0, 1).toUpperCase()}</span>
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-2xl font-black leading-tight">{s.name || 'Student'}</h1>
          <p className="text-sm font-semibold text-slate-500">{room.name} · {subjectTitle}{s.joinedAt > 0 ? ` · joined ${fmtDate(s.joinedAt)}` : ''}</p>
          <ActiveDot student={s} now={now} />
        </div>
        <LiveBadge />
      </section>

      {!sum.started ? (
        <div className="card p-5"><Empty icon={ClipboardList} title={NOT_ENOUGH}>{s.name || 'This student'} has joined but has not studied {subjectTitle} yet. This page fills in by itself as they do.</Empty></div>
      ) : (
        <>
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Lessons done" value={`${sum.done}/${sum.total}`} hint={`${sum.pctDone}% of the course`} />
            <Stat label="First-try accuracy" value={sum.accuracy === null ? null : `${sum.accuracy}%`} hint={`${sum.answers} answers so far`} tone={sum.accuracy !== null && sum.accuracy < 60 ? 'warn' : 'default'} />
            <Stat label="Stars" value={sum.stars} hint={`${sum.xp} XP`} />
            <Stat label="Streak" value={`${sum.streak} day${sum.streak === 1 ? '' : 's'}`} hint={sum.lastDay ? `last studied ${fmtDate(sum.lastDay)}` : undefined} />
          </section>
          <div className="card p-4"><Bar pct={sum.pctDone} /></div>

          {s.flags.length > 0 ? (
            <section className="card border-amber-200 bg-amber-50 p-4">
              <h2 className="mb-2 flex items-center gap-2 font-display text-lg font-black text-amber-800"><AlertTriangle className="h-5 w-5" aria-hidden /> Areas that may need support</h2>
              <ul className="list-disc space-y-1 pl-5 text-sm font-semibold text-amber-900">{s.flags.map((f) => <li key={f}>{f}</li>)}</ul>
            </section>
          ) : (
            <p className="text-sm font-semibold text-slate-500">No support signals in the data so far.</p>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <Lessons title="Needs work" icon={TrendingDown} tone="text-rose-700" rows={sum.lessons.weak} empty={sum.lessons.rows.length ? 'No lesson under 60% first try.' : `${NOT_ENOUGH}: each lesson needs a few answers first.`} />
            <Lessons title="Strong" icon={TrendingUp} tone="text-emerald-700" rows={sum.lessons.strong} empty={sum.lessons.rows.length ? 'No lesson at 85%+ first try yet.' : `${NOT_ENOUGH}: each lesson needs a few answers first.`} />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <section className="card p-4">
              <h2 className="mb-2 font-display text-lg font-black">Topics studied ({lessonsDone.length})</h2>
              {lessonsDone.length
                ? <ul className="space-y-1">{lessonsDone.map((l) => <li key={l.id} className="flex justify-between gap-2 text-sm font-bold"><span className="truncate">{l.title}</span><span className="text-amber-500">{'★'.repeat(l.stars)}</span></li>)}</ul>
                : <p className="text-sm font-semibold text-slate-500">No lesson completed yet.</p>}
            </section>
            <Scores title="Quiz results (unit quizzes)" entries={units} fmt={(v) => `${v}★`} />
            <Scores title="Assessments (past-paper style)" entries={exams} fmt={(v) => `${v}%`} />
          </div>
        </>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <section className="card p-4">
          <h2 className="mb-3 font-display text-lg font-black">Recent activity</h2>
          <ActivityFeed items={(s.activity || []).slice().sort((a, b) => b.t - a.t)} now={now} showStudent={false} empty="No activity recorded since joining this classroom." />
        </section>
        <section className="card p-4">
          <h2 className="mb-2 font-display text-lg font-black">Assignments</h2>
          <StudentWork assignments={assignments} progress={s.progress} />
        </section>
      </div>
    </>
  );
}

/** One student's live progress, for the teacher of their classroom only (enforced by the security rules). */
export default function StudentProfile({ classroomId, studentId }) {
  const room = useAsync(() => getClassroom(classroomId), [classroomId]);
  return (
    <div className="space-y-4">
      <ErrorNote onRetry={room.reload}>{room.error}</ErrorNote>
      {room.loading && !room.data ? <Spinner /> : room.data && <Body room={room.data} sid={studentId} />}
    </div>
  );
}
