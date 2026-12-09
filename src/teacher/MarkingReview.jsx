import { useEffect, useState } from 'react';
import { Camera, CheckCircle2, MessageSquareWarning, AlertTriangle, Loader2, PenLine } from 'lucide-react';
import { watchClassMarkings, reviewMarking, answerPhotos, photoMarkingOn } from '../exam/markClient.js';
import { STRUCTURED_BANK } from '../exam/bank.js';
import { Modal, ErrorNote } from '../components/ui.jsx';
import { ago } from '../lib/classActivity.js';

const STATUS = {
  'awaiting-teacher': ['To check', 'bg-sky-100 text-sky-800'],
  approved: ['Approved', 'bg-emerald-100 text-emerald-800'],
  'teacher-changed': ['Marks changed', 'bg-violet-100 text-violet-800'],
};
const millis = (t) => (t?.toMillis ? t.toMillis() : 0);
const marksOf = (m) => (m.review ? m.review.got : m.result.got);

/** Live list of a classroom's photo-marked set work. AI marks count only once the teacher approves them. */
export function MarkingReviewPanel({ room, now }) {
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');
  const [open, setOpen] = useState(null);
  useEffect(() => {
    if (!photoMarkingOn) return undefined;
    let live = true;
    let stop = null;
    watchClassMarkings(room.id, (l) => live && setList(l), () => live && setErr('Could not load marked work.'))
      .then((off) => { if (live) stop = off; else off(); })
      .catch(() => live && setErr('Could not load marked work.'));
    return () => { live = false; stop?.(); };
  }, [room.id]);
  if (!photoMarkingOn) return null;

  const toCheck = (list || []).filter((m) => m.status === 'awaiting-teacher');
  const current = open && list?.find((m) => m.id === open);
  return (
    <section className="card p-4">
      <h2 className="mb-1 flex items-center gap-2 font-display text-lg font-black"><Camera className="h-5 w-5" aria-hidden /> Answers marked from photos {toCheck.length > 0 && <span className="rounded-full bg-sky-600 px-2 text-xs text-white">{toCheck.length} to check</span>}</h2>
      <p className="mb-3 text-xs font-semibold text-slate-500">Set work marked by AI. The marks count only after you approve or change them.</p>
      <ErrorNote>{err}</ErrorNote>
      {!list && !err ? <Loader2 className="h-5 w-5 animate-spin text-slate-400" aria-label="Loading" /> : list?.length ? (
        <ul className="divide-y divide-slate-100">
          {list.map((m) => {
            const [label, tone] = STATUS[m.status] || ['Marked', 'bg-slate-100 text-slate-700'];
            return (
              <li key={m.id}>
                <button type="button" onClick={() => setOpen(m.id)} className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 rounded-lg px-1 py-2 text-left hover:bg-slate-50">
                  <span className="min-w-0 flex-1">
                    <span className="block font-extrabold">{m.studentName || 'Student'} · {m.title}</span>
                    <span className="block text-xs font-semibold text-slate-500">{ago(millis(m.createdAt), now)}{m.result.needsReview ? ' · some writing unreadable' : ''}</span>
                  </span>
                  {m.dispute && <span className="flex items-center gap-1 text-xs font-black text-amber-700"><MessageSquareWarning className="h-3.5 w-3.5" aria-hidden /> Misread?</span>}
                  <span className="text-sm font-black">{marksOf(m)}/{m.result.total}</span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-black ${tone}`}>{label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : <p className="text-sm font-semibold text-slate-500">Nothing yet. When students answer set structured questions with a photo, they appear here.</p>}
      {current && <ReviewModal room={room} m={current} onClose={() => setOpen(null)} />}
    </section>
  );
}

function ReviewModal({ room, m, onClose }) {
  const question = STRUCTURED_BANK[m.questionId];
  const start = Object.fromEntries(m.result.parts.map((p) => [p.label, (m.review?.parts.find((x) => x.label === p.label) || p).got]));
  const [marks, setMarks] = useState(start);
  const [note, setNote] = useState(m.review?.note || '');
  const [photos, setPhotos] = useState(null);
  const [state, setState] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!m.photos?.length) { setPhotos([]); return; }
    answerPhotos(m.uid, m.id, room.id).then((r) => setPhotos(r.photos)).catch(() => setPhotos([]));
  }, [m.id, m.uid, m.photos?.length, room.id]);

  const total = Object.values(marks).reduce((a, b) => a + b, 0);
  const save = async () => {
    setState('saving');
    setErr('');
    try {
      await reviewMarking(room.id, m.id, marks, note);
      setState('saved');
    } catch (e) {
      setErr(e.message);
      setState('');
    }
  };

  return (
    <Modal title={`${m.studentName || 'Student'} · ${m.title}`} onClose={onClose} wide>
      <div className="max-h-[70vh] space-y-3 overflow-y-auto pr-1">
        {m.photos?.length ? (
          photos === null ? <Loader2 className="h-5 w-5 animate-spin text-slate-400" aria-label="Loading photos" /> : (
            <div className="flex gap-2 overflow-x-auto">
              {photos.map((p, i) => <a key={i} href={`data:image/jpeg;base64,${p}`} target="_blank" rel="noreferrer"><img src={`data:image/jpeg;base64,${p}`} alt={`Student's answer, page ${i + 1}`} className="h-40 rounded-lg border-2 border-slate-200" /></a>)}
            </div>
          )
        ) : m.source === 'photo' ? <p className="text-xs font-bold text-slate-500">The photos have been deleted (kept for about four months). The marks and what was read are kept.</p> : <p className="text-xs font-bold text-slate-500">Typed answer, no photos.</p>}

        {m.dispute && (
          <p className="flex gap-2 rounded-xl border-2 border-amber-200 bg-amber-50 p-2 text-sm font-semibold text-amber-900">
            <MessageSquareWarning className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /><span><b>The student says part {m.dispute.part} was misread:</b> {m.dispute.text}</span>
          </p>
        )}

        <ol className="space-y-3">
          {m.result.parts.map((p) => {
            const qp = question?.parts.find((x) => x.label === p.label);
            return (
              <li key={p.label} className="rounded-xl border-2 border-slate-100 p-3">
                <div className="mb-1 flex items-center gap-2">
                  <b className="text-sm">{p.label}</b>
                  <span className="flex-1 truncate text-xs font-semibold text-slate-500">{qp?.q}</span>
                  <label className="flex items-center gap-1 text-sm font-black">
                    <span className="sr-only">Marks for {p.label}</span>
                    <input type="number" min={0} max={p.marks} value={marks[p.label]} onChange={(e) => setMarks((x) => ({ ...x, [p.label]: Math.max(0, Math.min(p.marks, Number(e.target.value) || 0)) }))} className="w-14 rounded-lg border-2 border-slate-200 px-1 text-center" />
                    /{p.marks}
                  </label>
                </div>
                {p.unreadable && <p className="flex items-center gap-1 text-xs font-bold text-amber-700"><AlertTriangle className="h-3.5 w-3.5" aria-hidden /> The AI could not read this part.</p>}
                {p.transcript && <p className="whitespace-pre-wrap rounded-lg bg-slate-50 p-2 text-xs font-semibold text-slate-700"><span className="font-extrabold text-slate-400">AI read: </span>{p.transcript}</p>}
                {qp && (
                  <ul className="mt-1 space-y-0.5">
                    {qp.scheme.map((line, i) => (
                      <li key={i} className={`flex gap-1 text-xs font-semibold ${p.ticks.includes(i) ? 'text-emerald-800' : 'text-slate-500'}`}>
                        {p.ticks.includes(i) ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-label="Awarded by AI" /> : <span className="h-3.5 w-3.5 shrink-0" />}
                        <b>{line.code}</b> {line.text}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ol>

        <label className="block text-sm font-bold">
          <span className="flex items-center gap-1"><PenLine className="h-4 w-4" aria-hidden /> Note to the student (optional)</span>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} rows={2} className="mt-1 w-full rounded-xl border-2 border-slate-200 p-2 text-sm font-semibold" />
        </label>
        <ErrorNote>{err}</ErrorNote>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <span className="flex-1 text-sm font-black">AI {m.result.got}/{m.result.total} · yours {total}/{m.result.total}</span>
        {state === 'saved' ? <span className="text-sm font-black text-emerald-700">Saved</span> : (
          <button type="button" className="btn btn-green" disabled={state === 'saving'} onClick={save}>{total === m.result.got ? 'Approve' : 'Save my marks'}</button>
        )}
      </div>
    </Modal>
  );
}
