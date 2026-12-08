import { useEffect, useMemo, useState } from 'react';
import { ClipboardList, Plus, Pencil, Trash2, ChevronDown, ChevronUp, Search, BookOpen, Trophy, FileText, CheckCircle2 } from 'lucide-react';
import { createAssignment, updateAssignment, deleteAssignment } from '../lib/classrooms.js';
import { catalogFor } from '../lib/assignCatalog.js';
import { classWork, dueLabel, sortWork, workProblem, workStatus } from '../lib/assignWork.js';
import { dayKey } from '../lib/srs.js';
import { Modal, TextField, ErrorNote, Spinner } from '../components/ui.jsx';
import { Bar } from './parts.jsx';

export const KIND_ICON = { lesson: BookOpen, unit: Trophy, paper: FileText };
const KIND_LABEL = { lesson: 'Lesson', unit: 'Unit quiz', paper: 'Paper' };

const addDays = (day, n) => {
  const d = new Date(`${day}T12:00:00`);
  d.setDate(d.getDate() + n);
  return dayKey(d);
};

/** Set or edit work: title, note, due date and items picked from the classroom subject's lessons, quizzes and papers. */
export function WorkModal({ room, initial, onClose }) {
  const today = dayKey();
  const [title, setTitle] = useState(initial?.title || '');
  const [note, setNote] = useState(initial?.note || '');
  const [due, setDue] = useState(initial?.due || addDays(today, 7));
  const [picked, setPicked] = useState(() => initial?.items || []);
  const [catalog, setCatalog] = useState(null);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    let live = true;
    catalogFor(room.subject).then((c) => live && setCatalog(c)).catch(() => live && setErr('Could not load the lesson list. Check your connection.'));
    return () => { live = false; };
  }, [room.subject]);

  const isPicked = (i) => picked.some((p) => p.k === i.k && p.id === i.id);
  const toggle = (i) => setPicked((ps) => (isPicked(i) ? ps.filter((p) => !(p.k === i.k && p.id === i.id)) : [...ps, { k: i.k, id: i.id, title: i.title }]));
  const groups = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const out = new Map();
    for (const i of catalog || []) {
      if (needle && !i.title.toLowerCase().includes(needle)) continue;
      if (!out.has(i.group)) out.set(i.group, []);
      out.get(i.group).push(i);
    }
    return [...out];
  }, [catalog, q]);

  const save = async (e) => {
    e.preventDefault();
    const work = { title, note, due, items: picked };
    const problem = workProblem(work);
    if (problem) { setErr(problem); return; }
    setBusy(true);
    setErr('');
    try {
      if (initial) await updateAssignment(room.id, initial.id, work);
      else await createAssignment(room.id, work);
      onClose();
    } catch {
      setErr('Could not save the assignment. Check your connection and try again.');
      setBusy(false);
    }
  };

  return (
    <Modal title={initial ? 'Edit assignment' : `Set work for ${room.name}`} onClose={onClose} wide>
      <form onSubmit={save} className="space-y-3">
        <TextField label="Title" required minLength={2} maxLength={80} placeholder="e.g. Forces revision" value={title} onChange={(e) => setTitle(e.target.value)} />
        <div className="grid gap-3 sm:grid-cols-[1fr_11rem]">
          <label className="block">
            <span className="text-sm font-bold text-slate-500">Note for students (optional)</span>
            <textarea maxLength={500} rows={2} value={note} onChange={(e) => setNote(e.target.value)} className="mt-1 w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 font-semibold outline-none focus:border-brand" />
          </label>
          <TextField label="Due date" type="date" required min={initial ? undefined : today} value={due} onChange={(e) => setDue(e.target.value)} />
        </div>

        <div>
          <div className="mb-1 flex items-center gap-2">
            <span className="text-sm font-bold text-slate-500">Work to do</span>
            <span className="ml-auto rounded-full bg-brand-soft px-2 py-0.5 text-xs font-black text-brand-dark">{picked.length} chosen</span>
          </div>
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" aria-hidden />
            <input type="search" placeholder="Search lessons, quizzes and papers" aria-label="Search lessons, quizzes and papers" value={q} onChange={(e) => setQ(e.target.value)} className="w-full rounded-xl border-2 border-slate-200 bg-white py-2 pl-9 pr-3 text-sm font-semibold outline-none focus:border-brand" />
          </label>
          <div className="mt-2 max-h-72 overflow-y-auto rounded-xl border-2 border-slate-100 p-2">
            {!catalog ? <Spinner label="Loading lessons…" /> : groups.length === 0 ? <p className="p-2 text-sm font-semibold text-slate-500">Nothing matches.</p> : groups.map(([group, items]) => (
              <fieldset key={group} className="mb-2">
                <legend className="px-1 text-xs font-black uppercase tracking-wide text-slate-500">{group}</legend>
                {items.map((i) => {
                  const Icon = KIND_ICON[i.k];
                  return (
                    <label key={`${i.k}:${i.id}`} className={`flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-semibold hover:bg-slate-50 ${isPicked(i) ? 'bg-brand-soft' : ''}`}>
                      <input type="checkbox" checked={isPicked(i)} onChange={() => toggle(i)} aria-label={`${KIND_LABEL[i.k]}: ${i.title}`} className="h-4 w-4 accent-brand" />
                      <Icon className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
                      <span className="min-w-0 flex-1 truncate">{i.title}</span>
                      <span className="text-[11px] font-bold text-slate-400">{KIND_LABEL[i.k]}</span>
                    </label>
                  );
                })}
              </fieldset>
            ))}
          </div>
          <p className="mt-1 text-xs font-semibold text-slate-500">Completion is tracked automatically: a lesson counts once finished, a quiz or paper once attempted.</p>
        </div>
        <ErrorNote>{err}</ErrorNote>
        <button type="submit" disabled={busy} className="btn btn-green w-full">{busy ? 'Saving…' : initial ? 'Save changes' : 'Set work'}</button>
      </form>
    </Modal>
  );
}

function WorkCard({ room, a, students, today, onEdit }) {
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState('');
  const w = classWork(a, students, today);
  const past = a.due < today;
  const remove = async () => {
    if (!window.confirm(`Delete "${a.title}"? Students' own progress is not affected.`)) return;
    try { await deleteAssignment(room.id, a.id); } catch { setErr('Could not delete it. Check your connection.'); }
  };
  return (
    <li className="rounded-2xl border-2 border-slate-100 p-3">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="font-extrabold leading-tight">{a.title}</p>
          <p className={`text-xs font-bold ${past ? 'text-slate-400' : a.due === today ? 'text-amber-700' : 'text-slate-500'}`}>{dueLabel(a.due, today)} · {a.items.length} item{a.items.length === 1 ? '' : 's'}</p>
        </div>
        <button type="button" onClick={() => onEdit(a)} className="icon-btn" aria-label={`Edit ${a.title}`} title="Edit"><Pencil className="h-4 w-4" /></button>
        <button type="button" onClick={remove} className="icon-btn" aria-label={`Delete ${a.title}`} title="Delete"><Trash2 className="h-4 w-4" /></button>
      </div>
      {a.note && <p className="mt-1 text-sm font-semibold text-slate-600">{a.note}</p>}
      {w.total > 0 ? (
        <>
          <div className="mt-2 flex items-center gap-2">
            <span className="flex-1"><Bar pct={Math.round((w.complete / w.total) * 100)} /></span>
            <span className="text-xs font-black text-slate-600">{w.complete}/{w.total} done</span>
          </div>
          <p className="mt-1 text-xs font-bold text-slate-500">
            {w.inProgress} in progress · {w.notStarted} not started{w.overdue > 0 && <span className="text-rose-700"> · {w.overdue} overdue</span>}
          </p>
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="mt-1 inline-flex items-center gap-1 text-xs font-extrabold text-brand-dark hover:underline">
            {open ? <ChevronUp className="h-3.5 w-3.5" aria-hidden /> : <ChevronDown className="h-3.5 w-3.5" aria-hidden />} {open ? 'Hide' : 'Show'} each student and the work
          </button>
        </>
      ) : <p className="mt-2 text-xs font-semibold text-slate-500">No students yet.</p>}
      {open && (
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          <ul className="space-y-1">
            {w.rows.map((r) => (
              <li key={r.student.id} className="flex items-center gap-2 text-sm font-semibold">
                {r.complete ? <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-label="Done" /> : <span className={`h-2.5 w-2.5 rounded-full ${r.overdue ? 'bg-rose-500' : r.started ? 'bg-amber-400' : 'bg-slate-300'}`} aria-hidden />}
                <a href={`#/teacher/class/${room.id}/student/${r.student.id}`} className="min-w-0 flex-1 truncate hover:underline">{r.student.name || 'Student'}</a>
                <span className={`text-xs font-bold ${r.overdue ? 'text-rose-700' : 'text-slate-500'}`}>{r.complete ? 'Done' : `${r.done}/${r.total}${r.overdue ? ' · overdue' : ''}`}</span>
              </li>
            ))}
          </ul>
          <ul className="space-y-1 text-sm font-semibold text-slate-600">
            {a.items.map((i) => {
              const Icon = KIND_ICON[i.k] || BookOpen;
              return <li key={`${i.k}:${i.id}`} className="flex items-center gap-2"><Icon className="h-4 w-4 shrink-0 text-slate-400" aria-hidden /><span className="truncate">{i.title}</span></li>;
            })}
          </ul>
        </div>
      )}
      <ErrorNote>{err}</ErrorNote>
    </li>
  );
}

/** The classroom's assignments with live completion, for its teacher. */
export function AssignmentsPanel({ room, students, assignments, error }) {
  const [editing, setEditing] = useState(null); // null | 'new' | assignment
  const today = dayKey();
  return (
    <section className="card p-4">
      <div className="mb-2 flex items-center gap-2">
        <h2 className="flex items-center gap-2 font-display text-lg font-black"><ClipboardList className="h-5 w-5" aria-hidden /> Assignments</h2>
        {!room.archived && <button type="button" onClick={() => setEditing('new')} className="btn btn-green ml-auto !px-3 !py-1.5 text-sm"><Plus className="h-4 w-4" aria-hidden /> Set work</button>}
      </div>
      <ErrorNote>{error}</ErrorNote>
      {!assignments && !error ? <Spinner /> : assignments?.length ? (
        <ul className="space-y-2">
          {sortWork(assignments, today).map((a) => <WorkCard key={a.id} room={room} a={a} students={students || []} today={today} onEdit={setEditing} />)}
        </ul>
      ) : assignments && <p className="text-sm font-semibold text-slate-500">{room.archived ? 'No assignments. Archived classrooms cannot get new work.' : 'No work set yet. Choose lessons, unit quizzes or papers, and completion is tracked for you.'}</p>}
      {editing && <WorkModal room={room} initial={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
    </section>
  );
}

/** One student's assignments in one classroom (teacher's student page). */
export function StudentWork({ assignments, progress }) {
  const today = dayKey();
  if (!assignments) return <Spinner />;
  if (!assignments.length) return <p className="text-sm font-semibold text-slate-500">No work set in this classroom yet.</p>;
  return (
    <ul className="space-y-2">
      {sortWork(assignments, today).map((a) => {
        const s = workStatus(a, progress, today);
        return (
          <li key={a.id} className="text-sm">
            <span className="flex items-center gap-2 font-extrabold">
              {s.complete ? <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-label="Done" /> : <span className={`h-2.5 w-2.5 rounded-full ${s.overdue ? 'bg-rose-500' : s.started ? 'bg-amber-400' : 'bg-slate-300'}`} aria-hidden />}
              <span className="min-w-0 flex-1 truncate">{a.title}</span>
              <span className={`text-xs font-bold ${s.overdue ? 'text-rose-700' : 'text-slate-500'}`}>{s.complete ? 'Done' : `${s.done}/${s.total}`}</span>
            </span>
            <span className="block pl-[18px] text-xs font-semibold text-slate-500">{dueLabel(a.due, today)}{s.overdue ? ' · overdue' : ''}</span>
          </li>
        );
      })}
    </ul>
  );
}
