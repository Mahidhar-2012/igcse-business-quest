// English practice papers, answered by typing on a page laid out like the real exam paper, then marked by the AI
// examiner on the marking server (never self-marked). Multiple matching (Exercise 2) has one right letter per
// question, so the app marks it instantly. Answers are saved on this device as the student types.
import { useEffect, useMemo, useState } from 'react';
import { X, Clock, Send, RotateCcw, CheckCircle2, XCircle, AlertTriangle, Loader2, FileText } from 'lucide-react';
import { ENGLISH_PAPERS, paperTotal } from './data/papers.js';
import { aiMarkingOn, markAnswer } from '../exam/markClient.js';
import { getStatus, subscribe } from '../lib/cloud.js';
import { wordsIn } from '../exam/aiMarking.js';

const ANS_KEY = (id) => `iq:en-paper:${id}`;
const RES_KEY = (id) => `iq:en-paper-result:${id}`;
const load = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full: keep going in memory */ } };

const INK = '#111827';
const PAPER = { background: '#fff', color: INK };

function useSignedIn() {
  const [user, setUser] = useState(() => getStatus().user);
  useEffect(() => subscribe((s) => setUser(s.user)), []);
  return !!user;
}

const fmtTime = (ms) => {
  const m = Math.max(0, Math.floor(ms / 60000));
  return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;
};

/** The typed text sent for one part. Note-making lines are joined, one note per line. */
const partText = (ans, p) => (p.lines ? (ans?.[p.label] || []).filter((l) => l?.trim()).join('\n') : ans?.[p.label] || '');
const answeredParts = (ex, ans) => ex.parts.filter((p) => partText(ans, p).trim()).length;

/* ----------------------------------------------------------------------------------------------------- list */

export function PaperList({ onPick, onExit }) {
  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-3xl px-4 py-6 outline-none">
      <button type="button" onClick={onExit} className="btn btn-ghost mb-4 !px-3 !py-2"><X className="h-4 w-4" aria-hidden /> Back to English</button>
      <h1 className="text-2xl font-extrabold">Practice papers</h1>
      <p className="mt-1 text-slate-600">Full papers in the Paper 1 Reading and Writing layout. Type every answer as you would write it in the exam, then hand it in. The AI examiner marks it and tells you what earned marks and what was missing.</p>
      {!aiMarkingOn && (
        <p className="mt-3 flex gap-2 rounded-lg border-2 border-amber-300 bg-amber-50 p-3 text-sm font-semibold text-amber-900">
          <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden /> AI marking is not switched on in this version of the app yet. You can sit a paper now: your answers are saved on this device and can be handed in once marking is on.
        </p>
      )}
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {ENGLISH_PAPERS.map((p) => {
          const res = load(RES_KEY(p.id), null);
          const ans = load(ANS_KEY(p.id), null);
          return (
            <li key={p.id}>
              <button type="button" onClick={() => onPick(p)} className="card flex h-full w-full flex-col p-4 text-left transition hover:border-slate-300">
                <span className="flex items-center gap-2 text-lg font-extrabold"><FileText className="h-5 w-5 text-brand" aria-hidden />{p.title}</span>
                <span className="mt-1 text-sm text-slate-600">{p.blurb}</span>
                <span className="mt-3 font-hand text-xl font-bold text-brand-dark">
                  {res?.got != null ? `Last mark: ${res.got} / ${res.total}` : ans?.answers ? 'Started, carry on' : `${paperTotal(p)} marks, six exercises`}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </main>
  );
}

/* ----------------------------------------------------------------------------------------------- answer boxes */

const lineInput = 'w-full border-0 border-b-2 border-dotted bg-transparent px-1 py-1.5 text-[1.05rem] outline-none focus:border-solid';
const lineStyle = { borderColor: '#9ca3af', color: INK };

function Marks({ n }) {
  return <span className="shrink-0 pl-3 font-bold" aria-label={`${n} mark${n > 1 ? 's' : ''}`}>[{n}]</span>;
}

function ShortPart({ p, value, onChange, locked }) {
  return (
    <li className="mb-5">
      <div className="flex items-start gap-2">
        <span className="w-6 shrink-0 font-bold">{p.label}</span>
        <p className="flex-1">{p.q}</p>
      </div>
      <div className="ml-8 mt-1 flex items-end">
        {p.marks > 1 ? (
          <textarea rows={2} value={value || ''} disabled={locked} onChange={(e) => onChange(e.target.value)} aria-label={`Answer to question ${p.label}`}
            className="w-full resize-none border-0 bg-transparent px-1 text-[1.05rem] leading-[2.1rem] outline-none"
            style={{ color: INK, backgroundImage: 'repeating-linear-gradient(transparent 0 calc(2.1rem - 2px), #9ca3af calc(2.1rem - 2px) 2.1rem)', backgroundSize: '6px 2.1rem' }} />
        ) : (
          <input value={value || ''} disabled={locked} onChange={(e) => onChange(e.target.value)} aria-label={`Answer to question ${p.label}`} className={lineInput} style={lineStyle} />
        )}
        <Marks n={p.marks} />
      </div>
    </li>
  );
}

function NotesPart({ p, value = [], onChange, locked }) {
  const heading = p.q.replace(/^Complete the notes\.\s*/, '');
  return (
    <div className="mb-6">
      <p className="font-bold">{heading}</p>
      <ul className="mt-1">
        {Array.from({ length: p.lines }, (_, i) => (
          <li key={i} className="flex items-end gap-2">
            <span aria-hidden className="pb-1.5">•</span>
            <input value={value[i] || ''} disabled={locked} aria-label={`${heading}, note ${i + 1}`} className={lineInput} style={lineStyle}
              onChange={(e) => { const next = [...value]; next[i] = e.target.value; onChange(next); }} />
          </li>
        ))}
      </ul>
      <p className="text-right font-bold">[{p.marks}]</p>
    </div>
  );
}

function WritingPart({ p, value, onChange, locked }) {
  const n = wordsIn(value);
  return (
    <div>
      {p.bullets ? (
        <>
          <p>{p.q.slice(0, p.q.indexOf(' In your'))}</p>
          <p className="mt-2">In your email, you should:</p>
          <ul className="ml-6 mt-1 list-disc">{p.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
          <p className="mt-2">{p.q.slice(p.q.indexOf('Write about'))}</p>
        </>
      ) : <p>{p.q}</p>}
      <textarea value={value || ''} disabled={locked} onChange={(e) => onChange(e.target.value)} rows={p.words.startsWith('about 80') ? 8 : 14} aria-label={`Your answer to Exercise ${p.label}`}
        spellCheck={false} autoCorrect="off" autoCapitalize="off"
        className="mt-4 w-full resize-y border-0 bg-transparent px-1 text-[1.05rem] leading-[2.2rem] outline-none"
        style={{ color: INK, backgroundImage: 'repeating-linear-gradient(transparent 0 calc(2.2rem - 1px), #c7cdd6 calc(2.2rem - 1px) 2.2rem)', backgroundAttachment: 'local' }} />
      <p className="mt-1 flex justify-between text-sm font-bold" style={{ color: '#4b5563' }}>
        <span>{n} word{n === 1 ? '' : 's'} (aim for {p.words})</span>
        <span>[{p.marks}]</span>
      </p>
    </div>
  );
}

function MatchPart({ p, value, onChange, locked }) {
  return (
    <li className="flex items-center gap-3 py-1.5">
      <span className="w-5 shrink-0 font-bold">{p.label}</span>
      <p className="flex-1">{p.q}</p>
      <input value={value || ''} disabled={locked} maxLength={1} aria-label={`Letter for question ${p.label}`}
        onChange={(e) => onChange(e.target.value.toUpperCase().replace(/[^A-D]/g, ''))}
        className="h-10 w-10 shrink-0 rounded border-2 text-center text-lg font-bold uppercase outline-none focus:border-[#2445d6]" style={{ borderColor: '#6b7280', color: INK, background: '#fff' }} />
      <Marks n={1} />
    </li>
  );
}

/* --------------------------------------------------------------------------------------------- one exercise */

function Exercise({ ex, ans = {}, setPart, locked }) {
  return (
    <section className="mb-10" aria-labelledby={`${ex.id}-h`}>
      <h2 id={`${ex.id}-h`} className="mb-2 text-xl font-extrabold">{ex.title}</h2>
      <p className="mb-3 font-bold">{ex.instructions}</p>

      {ex.kind === 'match' ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            {ex.texts.map(([letter, name, text]) => (
              <div key={letter} className="rounded border-2 p-3" style={{ borderColor: '#d1d5db' }}>
                <p className="mb-1 font-extrabold">{letter} &nbsp;{name}</p>
                <p className="text-[0.98rem] leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
          <p className="mb-1 mt-4 font-bold">Which person…</p>
          <ol>{ex.parts.map((p) => <MatchPart key={p.label} p={p} value={ans[p.label]} locked={locked} onChange={(v) => setPart(p.label, v)} />)}</ol>
        </>
      ) : (
        <>
          {(ex.kind === 'short' || ex.kind === 'notes') && (
            <article className="mb-6 rounded border-2 p-4 sm:p-5" style={{ borderColor: '#d1d5db' }}>
              <h3 className="mb-2 text-center text-lg font-extrabold">{ex.textTitle}</h3>
              {ex.stem.map((para) => <p key={para.slice(0, 30)} className="mb-3 text-[1.02rem] leading-relaxed last:mb-0">{para}</p>)}
            </article>
          )}
          {(ex.kind === 'email' || ex.kind === 'extended') && (
            <div className="mb-3">
              {ex.stem.filter((s) => !ex.instructions.startsWith(s)).map((s) => <p key={s} className="mb-2">{s}</p>)}
              {ex.quotes && <div className="my-3 grid gap-2 sm:grid-cols-2">{ex.quotes.map((q) => <p key={q} className="rounded border-2 border-dashed p-3 italic" style={{ borderColor: '#9ca3af' }}>{q}</p>)}</div>}
            </div>
          )}
          {ex.kind === 'short' && <ol>{ex.parts.map((p) => <ShortPart key={p.label} p={p} value={ans[p.label]} locked={locked} onChange={(v) => setPart(p.label, v)} />)}</ol>}
          {ex.kind === 'notes' && ex.parts.map((p) => <NotesPart key={p.label} p={p} value={ans[p.label]} locked={locked} onChange={(v) => setPart(p.label, v)} />)}
          {['summary', 'email', 'extended'].includes(ex.kind) && <WritingPart p={ex.parts[0]} value={ans[ex.parts[0].label]} locked={locked} onChange={(v) => setPart(ex.parts[0].label, v)} />}
        </>
      )}
    </section>
  );
}

/* ----------------------------------------------------------------------------------------------- results */

function matchResult(ex, ans = {}) {
  const parts = ex.parts.map((p) => ({ label: p.label, q: p.q, given: ans[p.label] || '', key: p.key, got: (ans[p.label] || '') === p.key ? 1 : 0 }));
  return { got: parts.reduce((n, p) => n + p.got, 0), total: parts.length, parts };
}

function ExerciseResult({ ex, ans, r, onRetry }) {
  const total = ex.parts.reduce((n, p) => n + p.marks, 0);
  if (ex.kind === 'match') {
    const m = matchResult(ex, ans);
    return (
      <ResultCard title={`${ex.title}: multiple matching`} got={m.got} total={total} note="Marked instantly: each question has one right letter.">
        <ul className="grid gap-1 sm:grid-cols-2">
          {m.parts.map((p) => (
            <li key={p.label} className="flex items-center gap-2 text-sm">
              {p.got ? <CheckCircle2 className="h-4 w-4 shrink-0 text-green-600" aria-hidden /> : <XCircle className="h-4 w-4 shrink-0 text-redpen" aria-hidden />}
              <span className="font-bold">{p.label}</span> you put {p.given || 'nothing'}{p.got ? '' : `, answer ${p.key}`}
            </li>
          ))}
        </ul>
      </ResultCard>
    );
  }
  if (!r || r.state === 'empty') return <ResultCard title={ex.title} got={0} total={total} note="Not answered, so not sent for marking." />;
  if (r.state === 'error') {
    return (
      <ResultCard title={ex.title} total={total} note={r.error}>
        <button type="button" className="btn btn-blue !py-2 text-sm" onClick={onRetry}><RotateCcw className="h-4 w-4" aria-hidden /> Mark this exercise again</button>
      </ResultCard>
    );
  }
  if (r.state === 'marking') return <ResultCard title={ex.title} total={total} note="The examiner is marking this…" busy />;
  const res = r.result;
  return (
    <ResultCard title={ex.title} got={res.got} total={res.total} note={res.feedback}>
      <ul className="space-y-3">
        {res.parts.map((p) => {
          const part = ex.parts.find((x) => x.label === p.label);
          return (
            <li key={p.label} className="rounded-lg border-2 border-slate-200 p-3">
              <p className="flex items-start gap-2 text-sm font-bold">
                <span className="flex-1">{ex.kind === 'short' ? `${p.label}. ${part?.q}` : ex.kind === 'notes' ? part?.q.replace(/^Complete the notes\.\s*/, '') : 'Your answer'}</span>
                <span className={`shrink-0 rounded-full px-2 py-0.5 ${p.got === p.marks ? 'bg-green-100 text-green-800' : p.got ? 'bg-amber-100 text-amber-900' : 'bg-rose-100 text-rose-800'}`}>{p.got} / {p.marks}</span>
              </p>
              {p.levels && (
                <ul className="mt-2 flex flex-wrap gap-2 text-sm">
                  {p.levels.map((l) => <li key={l.name} className="rounded-md border-2 border-slate-200 px-2 py-1"><b>{l.name}</b> {l.mark} / {l.max}{l.band ? `, ${l.band}` : ''}</li>)}
                </ul>
              )}
              {ex.kind !== 'summary' && ex.kind !== 'email' && ex.kind !== 'extended' && <p className="mt-1 whitespace-pre-line text-sm text-slate-500">You wrote: {partText(ans, part) || 'nothing'}</p>}
              {p.feedback && <p className="mt-1.5 text-[0.95rem]">{p.feedback}</p>}
            </li>
          );
        })}
      </ul>
    </ResultCard>
  );
}

function ResultCard({ title, got, total, note, busy, children }) {
  return (
    <section className="lesson-page mb-4">
      <div className="page-band flex items-baseline gap-3">
        <h3 className="flex-1 text-xl font-extrabold">{title}</h3>
        {busy ? <Loader2 className="h-6 w-6 animate-spin text-brand" aria-label="Marking" /> : got != null && <span className="font-hand text-3xl font-bold text-redpen">{got}/{total}</span>}
      </div>
      {note && <p className="mb-3 text-[0.95rem] text-slate-600">{note}</p>}
      {children}
    </section>
  );
}

/* --------------------------------------------------------------------------------------------- the exam */

export default function EnglishPaper({ paper, onExit }) {
  const signedIn = useSignedIn();
  const [store, setStore] = useState(() => load(ANS_KEY(paper.id), { answers: {}, startedAt: null }));
  const [marking, setMarking] = useState(() => load(RES_KEY(paper.id), null)?.marking || null); // { [exId]: { state, result?, error? } }
  const [phase, setPhase] = useState(() => (load(RES_KEY(paper.id), null) ? 'results' : store.startedAt ? 'sitting' : 'cover'));
  const [now, setNow] = useState(Date.now());
  const answers = store.answers;
  const locked = phase !== 'sitting';
  const total = paperTotal(paper);

  useEffect(() => save(ANS_KEY(paper.id), store), [paper.id, store]);
  useEffect(() => {
    if (phase !== 'sitting') return undefined;
    const t = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(t);
  }, [phase]);

  const setPart = (exId) => (label, v) => setStore((s) => ({ ...s, answers: { ...s.answers, [exId]: { ...s.answers[exId], [label]: v } } }));
  const unanswered = useMemo(() => paper.exercises.reduce((n, ex) => n + ex.parts.length - (ex.kind === 'match' ? ex.parts.filter((p) => answers[ex.id]?.[p.label]).length : answeredParts(ex, answers[ex.id])), 0), [paper, answers]);

  const markOne = async (ex) => {
    const typed = Object.fromEntries(ex.parts.map((p) => [p.label, partText(answers[ex.id], p).trim()]).filter(([, v]) => v));
    if (!Object.keys(typed).length) return { state: 'empty' };
    try {
      const out = await markAnswer({ questionId: ex.id, typed });
      return { state: 'done', result: out.result };
    } catch (e) {
      return { state: 'error', error: e.message || 'Marking failed. Try again.' };
    }
  };

  const persist = (m) => {
    const got = paper.exercises.reduce((n, ex) => n + (ex.kind === 'match' ? matchResult(ex, answers[ex.id]).got : m[ex.id]?.state === 'done' ? m[ex.id].result.got : 0), 0);
    save(RES_KEY(paper.id), { marking: m, got, total, at: Date.now() });
  };

  const handIn = async () => {
    if (unanswered && !window.confirm(`${unanswered} answer${unanswered === 1 ? ' is' : 's are'} still empty. Hand in anyway?`)) return;
    setPhase('results');
    window.scrollTo({ top: 0 });
    const ai = paper.exercises.filter((e) => e.kind !== 'match');
    const start = Object.fromEntries(ai.map((e) => [e.id, { state: 'marking' }]));
    setMarking(start);
    const results = await Promise.all(ai.map(async (e) => [e.id, await markOne(e)]));
    const m = Object.fromEntries(results);
    setMarking(m);
    persist(m);
  };

  const retry = async (ex) => {
    setMarking((m) => ({ ...m, [ex.id]: { state: 'marking' } }));
    const r = await markOne(ex);
    setMarking((m) => { const next = { ...m, [ex.id]: r }; persist(next); return next; });
  };

  const sitAgain = () => {
    if (!window.confirm('Clear your answers and marks and sit this paper again?')) return;
    localStorage.removeItem(RES_KEY(paper.id));
    setStore({ answers: {}, startedAt: Date.now() });
    setMarking(null);
    setPhase('sitting');
    window.scrollTo({ top: 0 });
  };

  const canMark = aiMarkingOn && signedIn;
  const got = marking ? paper.exercises.reduce((n, ex) => n + (ex.kind === 'match' ? matchResult(ex, answers[ex.id]).got : marking[ex.id]?.state === 'done' ? marking[ex.id].result.got : 0), 0) : 0;
  const busy = marking && Object.values(marking).some((r) => r.state === 'marking');

  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-3xl px-3 pb-28 pt-4 outline-none sm:px-4">
      <div className="mb-4 flex items-center gap-3">
        <button type="button" onClick={onExit} aria-label="Close paper (your answers are saved)" className="icon-btn"><X className="h-6 w-6" /></button>
        <h1 className="flex-1 text-lg font-extrabold">{paper.title}</h1>
        {phase === 'sitting' && store.startedAt && <span className="flex items-center gap-1 font-hand text-xl font-bold text-brand-dark" title="Time since you started"><Clock className="h-4 w-4" aria-hidden />{fmtTime(now - store.startedAt)}</span>}
      </div>

      {phase === 'cover' && (
        <section className="rounded-md p-6 shadow-sm sm:p-10" style={PAPER}>
          <p className="text-sm font-bold" style={{ color: '#4b5563' }}>English as a Second Language · Paper 1 layout · practice paper</p>
          <h2 className="mt-1 text-3xl font-extrabold">Reading and Writing</h2>
          <hr className="my-5" style={{ borderColor: '#d1d5db' }} />
          <h3 className="font-extrabold">Instructions</h3>
          <ul className="ml-5 mt-1 list-disc space-y-1">
            <li>Answer <b>all</b> questions.</li>
            <li>Type your answers in the spaces provided, as you would write them in the exam.</li>
            <li>The number of marks for each question or part question is shown in brackets [ ].</li>
            <li>Your answers are saved as you type. Hand the paper in when you have finished.</li>
          </ul>
          <h3 className="mt-5 font-extrabold">Information</h3>
          <ul className="ml-5 mt-1 list-disc space-y-1">
            <li>The total mark for this paper is {total}.</li>
            <li>This is an original practice paper written for this app, in the same layout as the exam. Marks per exercise may differ from the real paper.</li>
            <li>Exercises 1, 3, 4, 5 and 6 are marked by an AI examiner; Exercise 2 is marked instantly.</li>
          </ul>
          <button type="button" className="btn btn-green mt-8" onClick={() => { setNow(Date.now()); setStore((s) => ({ ...s, startedAt: s.startedAt || Date.now() })); setPhase('sitting'); }}>Start the paper</button>
        </section>
      )}

      {phase === 'sitting' && (
        <>
          <div className="rounded-md p-5 shadow-sm sm:p-10" style={{ ...PAPER, fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>
            {paper.exercises.map((ex) => <Exercise key={ex.id} ex={ex} ans={answers[ex.id]} setPart={setPart(ex.id)} locked={locked} />)}
            <p className="text-center font-bold" style={{ color: '#4b5563' }}>End of paper</p>
          </div>
          <div className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-slate-200 bg-white/95 px-4 py-3 backdrop-blur">
            <div className="mx-auto flex max-w-3xl items-center gap-3">
              <p className="flex-1 text-sm text-slate-600">
                {!aiMarkingOn ? 'AI marking is not switched on yet. Your answers are saved.' : !signedIn ? 'Sign in (top of the home page) to have your paper marked.' : unanswered ? `${unanswered} answer${unanswered === 1 ? '' : 's'} still empty` : 'Every question answered.'}
              </p>
              <button type="button" className="btn btn-green" disabled={!canMark} onClick={handIn}><Send className="h-4 w-4" aria-hidden /> Hand in for marking</button>
            </div>
          </div>
        </>
      )}

      {phase === 'results' && (
        <>
          <section className="lesson-page mb-6 text-center">
            <p className="mx-auto mb-2 grid h-28 w-28 -rotate-6 place-items-center rounded-full border-[3px] border-redpen font-hand text-4xl font-bold text-redpen">{busy ? '…' : `${got}/${total}`}</p>
            <h2 className="font-hand text-4xl font-bold text-brand-dark">{busy ? 'Marking your paper…' : 'Your paper is marked'}</h2>
            <p className="mt-1 text-slate-600">{busy ? 'This takes about a minute. You can stay on this page.' : 'Read the examiner’s comments below, then sit the paper again or try the other one.'}</p>
            {!busy && <button type="button" className="btn btn-ghost mt-4" onClick={sitAgain}><RotateCcw className="h-4 w-4" aria-hidden /> Sit this paper again</button>}
          </section>
          {paper.exercises.map((ex) => <ExerciseResult key={ex.id} ex={ex} ans={answers[ex.id]} r={marking?.[ex.id]} onRetry={() => retry(ex)} />)}
        </>
      )}
    </main>
  );
}
