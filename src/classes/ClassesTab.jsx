import { useState, useSyncExternalStore } from 'react';
import { School, ChevronLeft, LogIn, LogOut, BookOpen, ClipboardList } from 'lucide-react';
import { getStatus, subscribe } from '../lib/cloud.js';
import { joinClassroom, listMyClassrooms, getClassroom, leaveClassroom, cleanJoinCode } from '../lib/classrooms.js';
import { SUBJECT_BY_ID } from '../lib/subjects.js';
import { useAsync } from '../lib/useAsync.js';
import { openAccount } from '../hub/Account.jsx';
import { Empty, Spinner, ErrorNote, fmtDate } from '../components/ui.jsx';
import { SubjectBadge } from '../hub/parts.jsx';

function SignedOut() {
  return (
    <div className="card mt-4 space-y-3 p-5">
      <h2 className="flex items-center gap-2 font-display text-xl font-black"><School className="h-6 w-6 text-brand-dark" aria-hidden /> My Classrooms</h2>
      <p className="text-sm font-semibold text-slate-500">Every lesson, quiz and note in the app works without an account. Sign in to also:</p>
      <ul className="list-disc space-y-1 pl-5 text-sm font-semibold text-slate-600">
        <li>join your teacher's classroom with a class code</li>
        <li>keep your progress safe and use it on any device</li>
        <li>see your teacher's assignments (coming soon)</li>
      </ul>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => openAccount('in')} className="btn btn-green">Sign in</button>
        <button type="button" onClick={() => openAccount('up')} className="btn btn-ghost">Create account</button>
      </div>
      <p className="text-xs font-semibold text-slate-500">Teacher? Use the <a href="#/teacher" className="font-extrabold underline">teacher portal</a> instead.</p>
    </div>
  );
}

function JoinForm({ onJoined }) {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const id = await joinClassroom(code);
      setCode('');
      onJoined(id);
    } catch (x) {
      setErr(x.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="card space-y-2 p-4">
      <h2 className="font-display text-lg font-black">Join a classroom</h2>
      <div className="flex gap-2">
        <input
          value={code}
          onChange={(e) => setCode(cleanJoinCode(e.target.value))}
          placeholder="Class code"
          aria-label="Class code"
          autoComplete="off"
          spellCheck={false}
          className="min-w-0 flex-1 rounded-xl border-2 border-slate-200 bg-white px-3 py-2.5 font-mono text-lg font-black uppercase tracking-widest outline-none focus:border-brand"
        />
        <button type="submit" disabled={busy || code.length !== 7} className="btn btn-green"><LogIn className="h-4 w-4" aria-hidden /> {busy ? 'Joining…' : 'Join'}</button>
      </div>
      <p className="text-xs font-semibold text-slate-500">Your teacher gives you a 7-character code.</p>
      <ErrorNote>{err}</ErrorNote>
    </form>
  );
}

function Classroom({ id }) {
  const room = useAsync(() => getClassroom(id), [id]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const r = room.data;
  const s = r && SUBJECT_BY_ID[r.subject];
  const leave = async () => {
    if (!window.confirm(`Leave ${r.name}? You can join again later with the class code.`)) return;
    setBusy(true);
    try {
      await leaveClassroom(id);
      window.location.hash = '#/classes';
    } catch {
      setErr('Could not leave the classroom. Check your connection and try again.');
      setBusy(false);
    }
  };
  return (
    <div className="mt-4 space-y-3">
      <a href="#/classes" className="inline-flex items-center gap-1 text-sm font-extrabold text-slate-500 hover:text-brand-dark"><ChevronLeft className="h-4 w-4" aria-hidden /> My Classrooms</a>
      {room.loading && !r ? <Spinner /> : room.error ? (
        <Empty icon={School} title="This classroom isn't available">You may have left it, or your teacher may have removed you.</Empty>
      ) : r && (
        <>
          <section className="card flex items-start gap-3 p-5">
            {s && <SubjectBadge subject={s} size={56} />}
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-2xl font-black leading-tight">{r.name}</h2>
              <p className="text-sm font-semibold text-slate-500">{s?.title} · {r.teacherName}</p>
              <p className="text-xs font-semibold text-slate-500">{[r.grade && `Grade ${r.grade}`, r.section && `Section ${r.section}`, r.academicYear].filter(Boolean).join(' · ')}</p>
              {r.archived && <p className="mt-1 text-xs font-bold text-amber-700">Your teacher has archived this classroom.</p>}
            </div>
          </section>
          {s && <a href={s.hash} className="btn btn-green w-full"><BookOpen className="h-4 w-4" aria-hidden /> Study {s.title}</a>}
          <section className="card p-4">
            <h3 className="flex items-center gap-2 font-display text-lg font-black"><ClipboardList className="h-5 w-5" aria-hidden /> Assignments</h3>
            <p className="mt-1 text-sm font-semibold text-slate-500">Work your teacher sets will appear here. Keep studying {s?.title || 'this subject'} in the app: your progress already counts.</p>
          </section>
          <ErrorNote>{err}</ErrorNote>
          <button type="button" onClick={leave} disabled={busy} className="btn btn-ghost"><LogOut className="h-4 w-4" aria-hidden /> Leave classroom</button>
        </>
      )}
    </div>
  );
}

function MyClassrooms() {
  const rooms = useAsync(listMyClassrooms, []);
  return (
    <div className="mt-4 space-y-4">
      <JoinForm onJoined={(id) => { window.location.hash = `#/classes/${id}`; }} />
      <section>
        <h2 className="mb-2 font-display text-lg font-black">My Classrooms</h2>
        <ErrorNote onRetry={rooms.reload}>{rooms.error}</ErrorNote>
        {rooms.loading && !rooms.data ? <Spinner /> : rooms.data?.length ? (
          <ul className="space-y-2">
            {rooms.data.map((r) => {
              const s = SUBJECT_BY_ID[r.subject];
              return (
                <li key={r.id}>
                  <a href={`#/classes/${r.id}`} className={`card flex items-center gap-3 p-3 transition hover:bg-brand-soft ${r.archived ? 'opacity-70' : ''}`}>
                    {s && <SubjectBadge subject={s} size={44} />}
                    <span className="min-w-0 flex-1">
                      <span className="block font-extrabold leading-tight">{r.name}</span>
                      <span className="block text-sm font-semibold text-slate-500">{s?.title} · {r.teacherName}</span>
                      {r.joinedAt > 0 && <span className="block text-xs font-semibold text-slate-400">Joined {fmtDate(r.joinedAt)}{r.archived ? ' · archived' : ''}</span>}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        ) : <Empty icon={School} title="You haven't joined a classroom yet">Enter the code your teacher gave you above.</Empty>}
      </section>
    </div>
  );
}

/** Student "My Classrooms": join with a code, see joined classrooms, open one, leave. */
export default function ClassesTab({ classId }) {
  const st = useSyncExternalStore(subscribe, getStatus);
  if (!st.user) return <SignedOut />;
  if (!st.profile) return <div className="mt-4"><Spinner /></div>;
  if (st.profile.role !== 'student') {
    return <div className="mt-4"><Empty icon={School} title="This is a teacher account">Open the <a href="#/teacher" className="font-extrabold underline">teacher portal</a> to manage your classrooms.</Empty></div>;
  }
  return classId ? <Classroom key={classId} id={classId} /> : <MyClassrooms />;
}
