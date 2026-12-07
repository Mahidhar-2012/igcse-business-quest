import { useState } from 'react';
import { KeyRound, Copy, Check, Trash2 } from 'lucide-react';
import { issueTeacherCode, listTeacherCodes, withdrawTeacherCode } from '../lib/teacherCodes.js';
import { useAsync } from '../lib/useAsync.js';
import { SUBJECTS_META } from '../subjects.meta.js';
import { SUBJECT_BY_ID } from '../lib/subjects.js';
import { Spinner, ErrorNote, Empty, TextField, fmtDate } from '../components/ui.jsx';

function IssueForm({ onIssued }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subjects, setSubjects] = useState([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const toggle = (id) => setSubjects((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const submit = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) { setErr("Enter the teacher's full name."); return; }
    if (!subjects.length) { setErr('Choose at least one subject.'); return; }
    setBusy(true);
    setErr('');
    try {
      const code = await issueTeacherCode({ name, subjects, email });
      onIssued({ code, name: name.trim(), subjects });
      setName('');
      setEmail('');
      setSubjects([]);
    } catch (x) {
      setErr(x.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="card space-y-3 p-4">
      <h2 className="font-display text-lg font-black">Issue a teacher identification code</h2>
      <TextField label="Teacher's full name (students see this)" required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
      <fieldset>
        <legend className="text-sm font-bold text-slate-500">Subjects they teach</legend>
        <div className="mt-1 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {SUBJECTS_META.map((s) => (
            <label key={s.id} className={`flex cursor-pointer items-center gap-2 rounded-xl border-2 px-3 py-2 text-sm font-bold ${subjects.includes(s.id) ? 'border-brand bg-brand-soft text-brand-dark' : 'border-slate-200'}`}>
              <input type="checkbox" checked={subjects.includes(s.id)} onChange={() => toggle(s.id)} className="accent-current" /> {s.title}
            </label>
          ))}
        </div>
      </fieldset>
      <TextField label="Teacher's email (optional)" type="email" value={email} onChange={(e) => setEmail(e.target.value)} hint="If you fill this in, only that email address can use the code." />
      <ErrorNote>{err}</ErrorNote>
      <button type="submit" disabled={busy} className="btn btn-green w-full">{busy ? 'Issuing…' : 'Issue code'}</button>
    </form>
  );
}

function NewCode({ issued, onClose }) {
  const [copied, setCopied] = useState(false);
  const copy = () => navigator.clipboard?.writeText(issued.code).then(() => setCopied(true), () => {});
  return (
    <div role="status" className="card space-y-3 border-emerald-300 bg-emerald-50 p-4">
      <p className="text-sm font-bold text-emerald-800">Code for {issued.name} ({issued.subjects.map((id) => SUBJECT_BY_ID[id]?.title).join(', ')}):</p>
      <div className="flex items-center gap-2">
        <code className="flex-1 rounded-xl bg-white px-3 py-2 text-center font-mono text-2xl font-black tracking-widest text-slate-800">{issued.code}</code>
        <button type="button" onClick={copy} className="icon-btn" aria-label="Copy code">{copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}</button>
      </div>
      <p className="text-xs font-semibold text-emerald-800">Give this to the teacher now. It is shown only once, works once, and expires in 30 days.</p>
      <button type="button" onClick={onClose} className="text-sm font-bold underline">Done</button>
    </div>
  );
}

export default function AdminCodes() {
  const codes = useAsync(listTeacherCodes, []);
  const [issued, setIssued] = useState(null);
  const [err, setErr] = useState('');
  const withdraw = async (id) => {
    if (!window.confirm('Withdraw this code? It will stop working.')) return;
    try {
      await withdrawTeacherCode(id);
      codes.reload();
    } catch (x) {
      setErr(x.message);
    }
  };
  const statusOf = (c) => (c.used ? ['Used', 'bg-slate-100 text-slate-600'] : c.expires < Date.now() ? ['Expired', 'bg-amber-100 text-amber-800'] : ['Not used yet', 'bg-emerald-100 text-emerald-800']);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="flex items-center gap-2 font-display text-2xl font-black"><KeyRound className="h-6 w-6 text-brand-dark" aria-hidden /> Teacher codes</h1>
      {issued ? <NewCode issued={issued} onClose={() => setIssued(null)} /> : <IssueForm onIssued={(x) => { setIssued(x); codes.reload(); }} />}
      <section className="card p-4">
        <h2 className="font-display text-lg font-black">Issued codes</h2>
        <ErrorNote onRetry={codes.reload}>{codes.error}</ErrorNote>
        <ErrorNote>{err}</ErrorNote>
        {codes.loading && !codes.data ? <Spinner /> : codes.data?.length ? (
          <ul className="mt-2 divide-y divide-slate-100">
            {codes.data.map((c) => {
              const [label, cls] = statusOf(c);
              return (
                <li key={c.id} className="flex flex-wrap items-center gap-2 py-2">
                  <span className="min-w-0 flex-1">
                    <span className="block font-extrabold">{c.name}</span>
                    <span className="block text-xs font-semibold text-slate-500">
                      {c.subjects.map((id) => SUBJECT_BY_ID[id]?.title || id).join(', ')}{c.email ? ` · ${c.email}` : ''}{c.created ? ` · issued ${fmtDate(c.created)}` : ''}
                    </span>
                  </span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-black ${cls}`}>{label}</span>
                  {!c.used && <button type="button" onClick={() => withdraw(c.id)} className="icon-btn" aria-label={`Withdraw code for ${c.name}`}><Trash2 className="h-4 w-4" /></button>}
                </li>
              );
            })}
          </ul>
        ) : <div className="mt-2"><Empty icon={KeyRound} title="No codes yet">Issue a code above for each teacher at your school.</Empty></div>}
      </section>
    </div>
  );
}
