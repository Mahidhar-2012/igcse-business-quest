import { useState } from 'react';
import { ChevronLeft, Copy, Check, UserMinus, Users, Archive, ArchiveRestore, AlertTriangle } from 'lucide-react';
import { getClassroom, removeStudent, setArchived } from '../lib/classrooms.js';
import { classStats, recentActivity } from '../lib/classActivity.js';
import { useLiveRoster, useLiveAssignments } from './live.js';
import { AssignmentsPanel } from './Assignments.jsx';
import { MarkingReviewPanel } from './MarkingReview.jsx';
import { classWork } from '../lib/assignWork.js';
import { dayKey } from '../lib/srs.js';
import { Stat, LiveBadge, ActiveDot, Bar, ActivityFeed, NOT_ENOUGH } from './parts.jsx';
import { SUBJECT_BY_ID } from '../lib/subjects.js';
import { useAsync } from '../lib/useAsync.js';
import { Spinner, ErrorNote, Empty, fmtDate } from '../components/ui.jsx';
import { SubjectBadge } from '../hub/parts.jsx';

function JoinCode({ code, archived }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch { /* clipboard blocked: the code is still shown */ }
  };
  return (
    <div>
      <p className="text-xs font-extrabold uppercase tracking-wide text-slate-500">Class code</p>
      <div className="flex items-center gap-2">
        <span className={`rounded-xl bg-slate-100 px-3 py-1.5 font-mono text-2xl font-black tracking-widest ${archived ? 'line-through opacity-60' : ''}`} aria-label={`Class code ${code.split('').join(' ')}`}>{code}</span>
        <button type="button" onClick={copy} className="icon-btn !h-9 !w-9" aria-label="Copy class code">{copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}</button>
      </div>
      <p className="mt-1 text-xs font-semibold text-slate-500">{archived ? 'Switched off while the classroom is archived.' : 'Students enter this in My Classrooms to join.'}</p>
    </div>
  );
}

/** Live roster with each student's real progress; updates by itself as students study, join, leave or are removed. */
function Roster({ room }) {
  const { students, error, now } = useLiveRoster(room);
  const { assignments, error: workErr } = useLiveAssignments(room);
  const [err, setErr] = useState('');

  const remove = async (s) => {
    if (!window.confirm(`Remove ${s.name || 'this student'} from ${room.name}? Their own learning progress is not deleted.`)) return;
    try {
      await removeStudent(room.id, s.id);
    } catch {
      setErr('Could not remove the student. Check your connection and try again.');
    }
  };

  const st = students && classStats(students);
  const sorted = students && [...students].sort((a, b) => (b.active - a.active) || ((b.activeAt || 0) - (a.activeAt || 0)) || (a.name || '').localeCompare(b.name || ''));
  const today = dayKey();
  // Students behind on work: anyone with overdue, unfinished assignments.
  const behind = new Map();
  for (const a of assignments || []) {
    for (const r of classWork(a, students || [], today).rows) {
      if (r.overdue) behind.set(r.student.id, { student: r.student, n: (behind.get(r.student.id)?.n || 0) + 1 });
    }
  }
  const notStarted = students ? students.filter((s) => !s.summary.started) : [];

  return (
    <>
      {st && st.total > 0 && (
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Students" value={st.total} hint={`${st.started} have started`} />
          <Stat label="Active now" value={st.activeNow} tone={st.activeNow ? 'good' : 'default'} hint="in the last 5 minutes" />
          <Stat label="Avg progress" value={st.avgProgress === null ? null : `${st.avgProgress}%`} hint="lessons completed" />
          <Stat label="Avg accuracy" value={st.avgAccuracy === null ? null : `${st.avgAccuracy}%`} hint="right first time" />
        </section>
      )}

      <section className="card p-4">
        <div className="mb-2 flex items-center gap-2">
          <h2 className="flex items-center gap-2 font-display text-lg font-black"><Users className="h-5 w-5" aria-hidden /> Students {students && `(${students.length})`}</h2>
          {students && <span className="ml-auto"><LiveBadge /></span>}
        </div>
        <ErrorNote>{error || err}</ErrorNote>
        {!students && !error ? <Spinner /> : students?.length ? (
          <ul className="divide-y divide-slate-100">
            {sorted.map((s) => (
              <li key={s.id} className="flex items-center gap-3 py-2.5">
                <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-soft text-sm font-black text-brand-dark">
                  {(s.name || '?').slice(0, 1).toUpperCase()}
                  {s.active && <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" aria-hidden />}
                </span>
                <a href={`#/teacher/class/${room.id}/student/${s.id}`} className="min-w-0 flex-1 rounded-lg hover:bg-slate-50">
                  <span className="flex items-center gap-2">
                    <span className="truncate font-extrabold">{s.name || 'Unnamed student'}</span>
                    {s.flags.length > 0 && <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" aria-label="May need support" />}
                  </span>
                  <ActiveDot student={s} now={now} />
                  {s.summary.started ? (
                    <span className="mt-1 flex items-center gap-2">
                      <span className="w-24 sm:w-40"><Bar pct={s.summary.pctDone} /></span>
                      <span className="text-xs font-bold text-slate-500">{s.summary.done}/{s.summary.total} lessons · {s.summary.accuracy === null ? NOT_ENOUGH.toLowerCase() : `${s.summary.accuracy}% first try`}</span>
                    </span>
                  ) : <span className="block text-xs font-semibold text-slate-400">Not started yet{s.joinedAt > 0 ? ` · joined ${fmtDate(s.joinedAt)}` : ''}</span>}
                </a>
                <button type="button" onClick={() => remove(s)} className="icon-btn" aria-label={`Remove ${s.name || 'student'}`} title="Remove from classroom"><UserMinus className="h-4 w-4" /></button>
              </li>
            ))}
          </ul>
        ) : students && <Empty icon={Users} title="No students yet">Share the class code above. Students appear here the moment they join.</Empty>}
      </section>

      <AssignmentsPanel room={room} students={students} assignments={assignments} error={workErr} />
      <MarkingReviewPanel room={room} now={now} />

      {students && students.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="card p-4">
            <h2 className="mb-3 font-display text-lg font-black">Recent activity</h2>
            <ActivityFeed items={recentActivity([{ ...room, students }], 10)} now={now} />
          </section>
          <section className="card p-4">
            <h2 className="mb-2 font-display text-lg font-black">Not completing work</h2>
            {!assignments ? <Spinner /> : !assignments.length ? (
              <p className="text-sm font-semibold text-slate-500">No assignments set yet, so nothing is overdue.</p>
            ) : behind.size ? (
              <ul className="space-y-1">
                {[...behind.values()].map(({ student: s, n }) => (
                  <li key={s.id}><a href={`#/teacher/class/${room.id}/student/${s.id}`} className="flex justify-between gap-2 rounded-lg px-1 text-sm font-extrabold hover:bg-rose-50"><span>{s.name || 'Student'}</span><span className="text-xs font-bold text-rose-700">{n} overdue</span></a></li>
                ))}
              </ul>
            ) : <p className="text-sm font-bold text-emerald-700">Nobody has overdue work.</p>}
            {notStarted.length > 0 && <p className="mt-2 text-xs font-semibold text-slate-500">Joined but not studied yet: {notStarted.map((s) => s.name || 'Student').join(', ')}</p>}
          </section>
        </div>
      )}
    </>
  );
}

export default function ClassroomView({ classroomId }) {
  const room = useAsync(() => getClassroom(classroomId), [classroomId]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const r = room.data;
  const s = r && SUBJECT_BY_ID[r.subject];

  const toggleArchive = async () => {
    const msg = r.archived ? `Restore ${r.name}? Its class code will work again.` : `Archive ${r.name}? Its class code stops working, so nobody new can join. Current students stay.`;
    if (!window.confirm(msg)) return;
    setBusy(true);
    setErr('');
    try {
      await setArchived(r, !r.archived);
      room.reload();
    } catch {
      setErr('Could not update the classroom. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <a href="#/teacher/classes" className="inline-flex items-center gap-1 text-sm font-extrabold text-slate-500 hover:text-brand-dark"><ChevronLeft className="h-4 w-4" aria-hidden /> All classrooms</a>
      <ErrorNote onRetry={room.reload}>{room.error}</ErrorNote>
      {room.loading && !r ? <Spinner /> : r && (
        <>
          <section className="card flex flex-wrap items-start gap-4 p-5">
            {s && <SubjectBadge subject={s} size={56} />}
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-2xl font-black leading-tight">{r.name}</h1>
              <p className="text-sm font-semibold text-slate-500">{s?.title} · {[r.grade && `Grade ${r.grade}`, r.section && `Section ${r.section}`, r.academicYear].filter(Boolean).join(' · ')}</p>
              {r.archived && <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-black text-amber-800"><Archive className="h-3.5 w-3.5" aria-hidden /> Archived</p>}
            </div>
            <JoinCode code={r.joinCode} archived={r.archived} />
          </section>
          <Roster room={r} />
          <ErrorNote>{err}</ErrorNote>
          <button type="button" onClick={toggleArchive} disabled={busy} className="btn btn-ghost">
            {r.archived ? <><ArchiveRestore className="h-4 w-4" aria-hidden /> Restore classroom</> : <><Archive className="h-4 w-4" aria-hidden /> Archive classroom</>}
          </button>
        </>
      )}
    </div>
  );
}
