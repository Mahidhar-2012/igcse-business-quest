import { useEffect, useState } from 'react';
import { ChevronLeft, Copy, Check, UserMinus, Users, Archive, ArchiveRestore, Radio } from 'lucide-react';
import { getClassroom, watchRoster, removeStudent, setArchived } from '../lib/classrooms.js';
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

/** Live roster: updates by itself when a student joins, leaves or is removed. */
function Roster({ room }) {
  const [roster, setRoster] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    let stop = null;
    let live = true;
    watchRoster(room.id, (list) => live && setRoster(list), () => live && setErr('Could not load the students. Check your connection.'))
      .then((off) => { if (live) stop = off; else off(); })
      .catch(() => live && setErr('Could not load the students. Check your connection.'));
    return () => { live = false; stop?.(); };
  }, [room.id]);

  const remove = async (s) => {
    if (!window.confirm(`Remove ${s.name || 'this student'} from ${room.name}? Their own learning progress is not deleted.`)) return;
    try {
      await removeStudent(room.id, s.id);
    } catch {
      setErr('Could not remove the student. Check your connection and try again.');
    }
  };

  return (
    <section className="card p-4">
      <div className="mb-2 flex items-center gap-2">
        <h2 className="flex items-center gap-2 font-display text-lg font-black"><Users className="h-5 w-5" aria-hidden /> Students {roster && `(${roster.length})`}</h2>
        {roster && <span className="ml-auto flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-black text-emerald-700"><Radio className="h-3 w-3" aria-hidden /> Live</span>}
      </div>
      <ErrorNote>{err}</ErrorNote>
      {!roster && !err ? <Spinner /> : roster?.length ? (
        <ul className="divide-y divide-slate-100">
          {roster.map((s) => (
            <li key={s.id} className="flex items-center gap-3 py-2">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-soft text-sm font-black text-brand-dark">{(s.name || '?').slice(0, 1).toUpperCase()}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-extrabold">{s.name || 'Unnamed student'}</span>
                {s.joinedAt > 0 && <span className="block text-xs font-semibold text-slate-500">Joined {fmtDate(s.joinedAt)}</span>}
              </span>
              <button type="button" onClick={() => remove(s)} className="icon-btn" aria-label={`Remove ${s.name || 'student'}`} title="Remove from classroom"><UserMinus className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
      ) : roster && <Empty icon={Users} title="No students yet">Share the class code above. Students appear here the moment they join.</Empty>}
      <p className="mt-3 text-xs font-semibold text-slate-500">Each student's progress and activity arrive with the live classroom dashboard in the next phase.</p>
    </section>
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
