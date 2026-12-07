import { useState } from 'react';
import { Plus, School, Users, Archive } from 'lucide-react';
import { getStatus } from '../lib/cloud.js';
import { createClassroom, listTeacherClassrooms } from '../lib/classrooms.js';
import { SUBJECT_BY_ID } from '../lib/subjects.js';
import { useAsync } from '../lib/useAsync.js';
import { Spinner, ErrorNote, Empty, Modal, TextField } from '../components/ui.jsx';
import { SubjectBadge } from '../hub/parts.jsx';

/** "2026-27" from June onwards, "2025-26" before. */
export const academicYear = (d = new Date()) => {
  const y = d.getFullYear();
  const start = d.getMonth() >= 5 ? y : y - 1;
  return `${start}-${String(start + 1).slice(2)}`;
};

function CreateModal({ onClose, onCreated }) {
  const subjects = (getStatus().profile?.subjects || []).map((id) => SUBJECT_BY_ID[id]).filter(Boolean);
  const [f, setF] = useState({ name: '', grade: '', section: '', subject: subjects[0]?.id || '', academicYear: academicYear() });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault();
    if (f.name.trim().length < 2) { setErr('Give the classroom a name.'); return; }
    setBusy(true);
    setErr('');
    try {
      onCreated(await createClassroom(f));
    } catch (x) {
      setErr(x.message);
      setBusy(false);
    }
  };
  return (
    <Modal title="New classroom" onClose={onClose} wide>
      <form onSubmit={submit} className="space-y-3">
        <TextField label="Classroom name" required minLength={2} maxLength={80} placeholder="e.g. Physics 10A" value={f.name} onChange={set('name')} />
        <div className="grid grid-cols-2 gap-3">
          <TextField label="Class / grade" maxLength={20} placeholder="10" value={f.grade} onChange={set('grade')} />
          <TextField label="Section" maxLength={20} placeholder="A" value={f.section} onChange={set('section')} />
        </div>
        <label className="block">
          <span className="text-sm font-bold text-slate-500">Subject</span>
          <select value={f.subject} onChange={set('subject')} className="mt-1 w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2.5 font-semibold outline-none focus:border-brand">
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.title} ({s.code})</option>)}
          </select>
          <span className="text-xs font-semibold text-slate-500">Only the subjects on your teacher code are listed.</span>
        </label>
        <TextField label="Academic year" required maxLength={12} value={f.academicYear} onChange={set('academicYear')} />
        <ErrorNote>{err}</ErrorNote>
        <button type="submit" disabled={busy} className="btn btn-green w-full">{busy ? 'Creating…' : 'Create classroom'}</button>
      </form>
    </Modal>
  );
}

export default function Classrooms() {
  const rooms = useAsync(listTeacherClassrooms, []);
  const [creating, setCreating] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const list = (rooms.data || []).filter((r) => showArchived || !r.archived);
  const archivedCount = (rooms.data || []).filter((r) => r.archived).length;
  const totalStudents = (rooms.data || []).filter((r) => !r.archived).reduce((n, r) => n + (r.studentCount || 0), 0);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex-1">
          <h1 className="font-display text-2xl font-black">Classrooms</h1>
          {rooms.data && <p className="text-sm font-bold text-slate-500">{rooms.data.length - archivedCount} active · {totalStudents} student{totalStudents === 1 ? '' : 's'} enrolled</p>}
        </div>
        {archivedCount > 0 && (
          <label className="flex items-center gap-2 text-sm font-bold text-slate-500">
            <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} className="h-4 w-4" /> Show archived ({archivedCount})
          </label>
        )}
        <button type="button" onClick={() => setCreating(true)} className="btn btn-green"><Plus className="h-4 w-4" aria-hidden /> New classroom</button>
      </div>
      <ErrorNote onRetry={rooms.reload}>{rooms.error}</ErrorNote>
      {rooms.loading && !rooms.data ? <Spinner /> : list.length ? (
        <ul className="grid gap-3 sm:grid-cols-2">
          {list.map((r) => {
            const s = SUBJECT_BY_ID[r.subject];
            return (
              <li key={r.id}>
                <a href={`#/teacher/class/${r.id}`} className={`card flex h-full items-center gap-3 p-4 transition hover:bg-brand-soft focus-visible:outline focus-visible:outline-4 focus-visible:outline-sky-300 ${r.archived ? 'opacity-70' : ''}`}>
                  {s && <SubjectBadge subject={s} size={48} />}
                  <span className="min-w-0 flex-1">
                    <span className="block font-extrabold leading-tight">{r.name}</span>
                    <span className="block text-sm font-semibold text-slate-500">
                      {s?.title} · {[r.grade && `Grade ${r.grade}`, r.section && `Section ${r.section}`, r.academicYear].filter(Boolean).join(' · ')}
                    </span>
                    <span className="mt-1 flex items-center gap-3 text-xs font-bold text-slate-500">
                      <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" aria-hidden /> {r.studentCount ?? '…'} student{r.studentCount === 1 ? '' : 's'}</span>
                      <span className="font-mono tracking-widest">{r.joinCode}</span>
                      {r.archived && <span className="flex items-center gap-1"><Archive className="h-3.5 w-3.5" aria-hidden /> Archived</span>}
                    </span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      ) : <Empty icon={School} title="No classrooms yet">Create your first classroom, then share its join code with your students.</Empty>}
      {creating && <CreateModal onClose={() => setCreating(false)} onCreated={(room) => { setCreating(false); window.location.hash = `#/teacher/class/${room.id}`; }} />}
    </div>
  );
}
