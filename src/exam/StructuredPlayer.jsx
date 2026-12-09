import { useEffect, useMemo, useState } from 'react';
import { X, ArrowRight, ArrowLeft, Clock, ClipboardCheck, Camera, Trophy, Check, PenLine, Info, Eye, AlertTriangle, UserCheck, MessageSquareWarning } from 'lucide-react';
import { SoundController } from '../lib/SoundController.js';
import { celebrate } from '../lib/fx.js';
import { totalMarks, suggestedMinutes, questionScore, partScore, commandOf } from './structured.js';
import PhotoMark from './PhotoMark.jsx';
import { photoMarkingOn, disputePart } from './markClient.js';

const CODE_HELP = {
  B1: 'A mark for this point',
  C1: 'A method mark. A correct final answer earns it too, even with no working',
  A1: 'The answer mark: the right value with the right unit',
  M1: 'A method mark that must be shown',
};
const CODE_STYLE = { B1: 'bg-sky-100 text-sky-800', C1: 'bg-amber-100 text-amber-800', A1: 'bg-emerald-100 text-emerald-800', M1: 'bg-rose-100 text-rose-800' };

const CodeBadge = ({ code }) => (
  <span title={CODE_HELP[code]} className={`h-fit shrink-0 rounded px-1.5 text-[11px] font-extrabold ${CODE_STYLE[code]}`}>{code}</span>
);

/** The part's question text with its command word picked out, as on a real paper. */
function PartText({ p }) {
  const cw = commandOf(p.q);
  return (
    <span>
      {cw ? <><b className="text-violet-700">{cw}</b>{p.q.slice(cw.length)}</> : p.q}
    </span>
  );
}

function Frame({ onExit, onBack, label, children, footer }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onExit();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onExit]);
  return (
    <div className="mx-auto min-h-screen max-w-2xl px-4 pb-32 pt-4">
      <div className="mb-5 flex items-center gap-2">
        <button type="button" onClick={onExit} aria-label="Exit (Esc)" className="rounded-xl p-2 text-slate-500 hover:bg-slate-200"><X className="h-6 w-6" /></button>
        {onBack && <button type="button" onClick={onBack} className="flex items-center gap-1 rounded-xl px-2 py-1 text-sm font-extrabold text-slate-600 hover:bg-slate-200"><ArrowLeft className="h-4 w-4" aria-hidden /> All questions</button>}
        <span className="ml-auto text-xs font-extrabold text-violet-600">{label}</span>
      </div>
      {children}
      {footer && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-slate-200 bg-white/95 px-4 py-4 backdrop-blur">
          <div className="mx-auto flex max-w-2xl flex-wrap justify-end gap-3">{footer}</div>
        </div>
      )}
    </div>
  );
}

/** The question as it would appear on the paper: stem, then each part with its marks. */
function QuestionPaper({ question, answers, setAnswers, typing }) {
  return (
    <>
      <section className="mb-4 rounded-2xl border-2 border-sky-200 bg-sky-50/70 p-4">
        <p className="text-base font-semibold leading-relaxed text-slate-800">{question.stem}</p>
      </section>
      <ol className="space-y-4">
        {question.parts.map((p) => (
          <li key={p.label} className="card p-4">
            <div className="flex items-start gap-3">
              <span className="shrink-0 rounded-lg bg-slate-100 px-2 py-0.5 text-sm font-extrabold">{p.label}</span>
              <p className="flex-1 font-semibold leading-relaxed text-slate-800"><PartText p={p} /></p>
              <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-sm font-extrabold text-amber-800">[{p.marks}]</span>
            </div>
            {typing && (
              <>
                <label className="sr-only" htmlFor={`ans-${p.label}`}>Your answer to part {p.label}</label>
                <textarea
                  id={`ans-${p.label}`}
                  value={answers[p.label] || ''}
                  onChange={(e) => setAnswers((a) => ({ ...a, [p.label]: e.target.value }))}
                  rows={Math.min(8, p.marks + 1)}
                  placeholder={p.unit ? `Show your working. Answer in ${p.unit}.` : 'Your answer…'}
                  className="mt-3 w-full rounded-xl border-2 border-slate-200 bg-white p-3 font-semibold outline-none focus:border-violet-400"
                />
              </>
            )}
          </li>
        ))}
      </ol>
    </>
  );
}

/** One scheme line as a tickable row. */
function SchemeLine({ m, on, implied, onToggle, readOnly }) {
  return (
    <label className={`flex items-start gap-3 rounded-xl border-2 p-2.5 text-sm font-semibold ${on ? 'border-green-300 bg-green-50' : implied ? 'border-emerald-200 bg-emerald-50/50' : 'border-slate-200'} ${readOnly ? '' : 'cursor-pointer'}`}>
      <input type="checkbox" checked={on || implied} disabled={readOnly || implied} onChange={onToggle} className="mt-0.5 h-4 w-4 accent-green-600" />
      <CodeBadge code={m.code} />
      <span className="flex-1">
        {m.text}
        {implied && <span className="block text-xs font-bold text-emerald-700">Given, because the final answer is right</span>}
        {m.accept?.length > 0 && <span className="block text-xs font-bold text-slate-500">Also accept: {m.accept.join('; ')}</span>}
        {m.reject?.length > 0 && <span className="block text-xs font-bold text-rose-600">Do not accept: {m.reject.join('; ')}</span>}
        {m.note && <span className="block text-xs font-bold text-slate-500">{m.note}</span>}
      </span>
    </label>
  );
}

/** Mark scheme for every part, tickable. ticks: { label: Set } */
export function MarkScheme({ question, ticks, setTicks, answers, readOnly = false, ai = null }) {
  const toggle = (label, i) =>
    setTicks((t) => {
      const s = new Set(t[label] || []);
      s.has(i) ? s.delete(i) : s.add(i);
      return { ...t, [label]: s };
    });
  return (
    <ol className="space-y-4">
      {question.parts.map((p) => {
        const set = ticks[p.label] || new Set();
        const answerRight = p.scheme.some((m, i) => m.code === 'A1' && set.has(i));
        const got = partScore(p, set);
        return (
          <li key={p.label} className="card p-4">
            <div className="mb-2 flex items-start gap-3">
              <span className="shrink-0 rounded-lg bg-slate-100 px-2 py-0.5 text-sm font-extrabold">{p.label}</span>
              <p className="flex-1 text-sm font-semibold text-slate-600"><PartText p={p} /></p>
              <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-sm font-extrabold ${got === p.marks ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>{got}/{p.marks}</span>
            </div>
            {ai && <AiPart part={ai.result.parts.find((x) => x.label === p.label)} markingId={ai.id} hasTeacher={ai.status === 'awaiting-teacher'} />}
            {!ai && answers?.[p.label] && <p className="mb-2 whitespace-pre-wrap rounded-xl bg-slate-50 p-2 text-sm font-semibold text-slate-700"><span className="text-xs font-extrabold text-slate-400">Your answer</span><br />{answers[p.label]}</p>}
            {p.scheme.length > p.marks && <p className="mb-2 text-xs font-bold text-slate-500">Any {p.marks} of these {p.scheme.length} points.</p>}
            <ul className="space-y-2">
              {p.scheme.map((m, i) => (
                <li key={i}>
                  <SchemeLine m={m} on={set.has(i)} implied={!set.has(i) && answerRight && m.code === 'C1'} onToggle={() => toggle(p.label, i)} readOnly={readOnly} />
                </li>
              ))}
            </ul>
            {p.ecf && <p className="mt-2 flex items-start gap-1 text-xs font-bold text-slate-500"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />Error carried forward: if your answer to {p.ecf} was wrong but you used it correctly here, you still get these marks.</p>}
          </li>
        );
      })}
    </ol>
  );
}

/** What the AI read for one part, its feedback, and "That's not what I wrote". */
function AiPart({ part, markingId, hasTeacher }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [state, setState] = useState(''); // '' | sending | sent | error
  if (!part) return null;
  const send = async () => {
    setState('sending');
    try { await disputePart(markingId, part.label, text); setState('sent'); } catch { setState('error'); }
  };
  return (
    <div className="mb-2 space-y-2">
      <div className="rounded-xl bg-slate-50 p-2 text-sm font-semibold text-slate-700">
        <p className="flex items-center gap-1 text-xs font-extrabold text-slate-400"><Eye className="h-3.5 w-3.5" aria-hidden /> What we read</p>
        {part.unreadable ? <p className="font-bold text-amber-700">We could not read this part clearly, so it has no marks yet.</p> : <p className="whitespace-pre-wrap">{part.transcript || '(nothing written)'}</p>}
      </div>
      {part.feedback && <p className="rounded-xl bg-violet-50 p-2 text-sm font-semibold text-violet-900">{part.feedback}</p>}
      {state === 'sent' ? <p className="text-xs font-bold text-emerald-700">{hasTeacher ? 'Thanks. This is flagged for your teacher to check.' : 'Thanks, noted. Check this part yourself against the mark scheme below.'}</p> : !open ? (
        <button type="button" onClick={() => setOpen(true)} className="flex items-center gap-1 text-xs font-extrabold text-slate-500 hover:text-violet-700 hover:underline"><MessageSquareWarning className="h-3.5 w-3.5" aria-hidden /> That's not what I wrote</button>
      ) : (
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-600" htmlFor={`dispute-${part.label}`}>What did you actually write for {part.label}?</label>
          <textarea id={`dispute-${part.label}`} value={text} onChange={(e) => setText(e.target.value)} maxLength={500} rows={2} className="w-full rounded-xl border-2 border-slate-200 p-2 text-sm font-semibold outline-none focus:border-violet-400" />
          <div className="flex gap-2">
            <button type="button" className="btn btn-ghost !px-3 !py-1.5 text-xs" onClick={() => setOpen(false)}>Cancel</button>
            <button type="button" className="btn btn-blue !px-3 !py-1.5 text-xs" disabled={!text.trim() || state === 'sending'} onClick={send}>Flag it</button>
          </div>
          {state === 'error' && <p className="text-xs font-bold text-rose-700">Could not send that. Try again.</p>}
        </div>
      )}
    </div>
  );
}

function AiStatus({ ai }) {
  const { status, result, marker } = ai;
  return (
    <div className="mb-4 space-y-2">
      {status === 'awaiting-teacher' && <p className="flex gap-2 rounded-xl border-2 border-sky-200 bg-sky-50 p-3 text-sm font-semibold text-sky-900"><UserCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />Set work: your teacher checks these marks before they count.</p>}
      {(result.parts.some((p) => p.unreadable) || !result.readable) && <p className="flex gap-2 rounded-xl border-2 border-amber-200 bg-amber-50 p-3 text-sm font-semibold text-amber-900"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />{result.readable ? 'Some of your writing could not be read, so those parts have no marks. Retake the photo, or mark it yourself.' : 'These photos did not look like an answer to this question.'}</p>}
      {result.feedback && <p className="rounded-xl bg-violet-50 p-3 text-sm font-semibold text-violet-900"><b>Next time:</b> {result.feedback}</p>}
      {marker === 'stand-in' && <p className="text-xs font-bold text-slate-400">Marked by the test stand-in, not the real AI.</p>}
    </div>
  );
}

/**
 * Cambridge-style structured questions: pick a question, answer it on paper (or type), then mark it with the scheme.
 * set = { id, title, questions }. best = state.exams. onRecord(id, pct). photo = optional photo-marking component.
 */
export default function StructuredPlayer({ set, best = {}, onRecord, onExit, work = null, unitLabel }) {
  const [qid, setQid] = useState(null);
  const [phase, setPhase] = useState('pick'); // pick | work | mark | done
  const [typing, setTyping] = useState(false);
  const [answers, setAnswers] = useState({});
  const [ticks, setTicks] = useState({});
  const [ai, setAi] = useState(null); // the marking server's reply, when marked from a photo or by AI
  const question = useMemo(() => set.questions.find((q) => q.id === qid), [set, qid]);

  const open = (id) => {
    SoundController.click();
    setQid(id);
    setPhase('work');
    setTyping(false);
    setAnswers({});
    setTicks({});
    setAi(null);
    window.scrollTo({ top: 0 });
  };
  const toList = () => { setPhase('pick'); setQid(null); window.scrollTo({ top: 0 }); };

  const finish = (fromTicks = ticks) => {
    const s = questionScore(question, fromTicks);
    onRecord(question.id, s.pct);
    onRecord(set.id, s.pct);
    SoundController.complete();
    if (s.pct >= 70) celebrate();
    setTicks(fromTicks);
    setPhase('done');
    window.scrollTo({ top: 0 });
  };

  if (phase === 'pick' || !question) {
    return (
      <Frame onExit={onExit} label={unitLabel || 'Structured questions'}>
        <h1 className="mb-1 text-3xl font-extrabold">{set.title}</h1>
        <p className="mb-4 text-sm font-semibold text-slate-600">Multi-part questions in the style of Paper 4, with a mark scheme written the way examiners write theirs. Answer on paper, then mark it yourself or from a photo.</p>
        <ul className="space-y-2">
          {set.questions.map((q, n) => {
            const b = best[q.id];
            return (
              <li key={q.id}>
                <button type="button" onClick={() => open(q.id)} className="card flex w-full items-center gap-3 p-3 text-left transition hover:bg-violet-50">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-violet-100 font-extrabold text-violet-700">{n + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-extrabold leading-tight">{q.title}</span>
                    <span className="block text-xs font-semibold text-slate-500">{totalMarks(q)} marks · about {suggestedMinutes(q)} min · {q.parts.length} parts</span>
                  </span>
                  {b > 0 ? <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-extrabold ${b >= 70 ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>Best {b}%</span> : null}
                  <ArrowRight className="h-5 w-5 shrink-0 text-slate-400" aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
      </Frame>
    );
  }

  const total = totalMarks(question);

  if (phase === 'work') {
    const footer = (
      <>
        {photoMarkingOn && <button type="button" className="btn btn-blue" onClick={() => { setPhase('photo'); window.scrollTo({ top: 0 }); }}><Camera className="h-5 w-5" aria-hidden /> Mark from a photo</button>}
        <button type="button" className="btn btn-green" onClick={() => { setPhase('mark'); window.scrollTo({ top: 0 }); }}><ClipboardCheck className="h-5 w-5" aria-hidden /> Mark it myself</button>
      </>
    );
    return (
      <Frame onExit={onExit} onBack={toList} label={unitLabel || 'Structured question'} footer={footer}>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <h1 className="flex-1 text-2xl font-extrabold">{question.title}</h1>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-extrabold text-amber-800">{total} marks</span>
          <span className="flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-sm font-extrabold text-slate-700"><Clock className="h-4 w-4" aria-hidden /> {suggestedMinutes(question)} min</span>
        </div>
        <div className="mb-3 flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-600">
          <span>Answer on paper as you would in the exam. Show your working.</span>
          <button type="button" onClick={() => setTyping((t) => !t)} className="ml-auto flex items-center gap-1 rounded-lg px-2 py-1 font-extrabold text-violet-700 hover:bg-violet-50" aria-pressed={typing}>
            <PenLine className="h-4 w-4" aria-hidden /> {typing ? 'Hide answer boxes' : 'Type my answers instead'}
          </button>
        </div>
        <QuestionPaper question={question} answers={answers} setAnswers={setAnswers} typing={typing} />
      </Frame>
    );
  }

  if (phase === 'photo') {
    const marked = (reply) => {
      setAi(reply);
      finish(Object.fromEntries(reply.result.parts.map((p) => [p.label, new Set(p.ticks)])));
    };
    return (
      <Frame onExit={onExit} onBack={() => setPhase('work')} label="Photo marking">
        <PhotoMark question={question} answers={typing ? answers : {}} work={work} onCancel={() => setPhase('work')} onMarked={marked} />
      </Frame>
    );
  }

  if (phase === 'mark') {
    const s = questionScore(question, ticks);
    return (
      <Frame
        onExit={onExit}
        onBack={toList}
        label="Mark scheme"
        footer={<><button type="button" className="btn btn-ghost" onClick={() => setPhase('work')}>Back to the question</button><button type="button" className="btn btn-green" onClick={() => finish()}>Done · {s.got}/{total} <Check className="h-5 w-5" aria-hidden /></button></>}
      >
        <h1 className="mb-1 text-2xl font-extrabold">Mark your answer</h1>
        <p className="mb-2 text-sm font-semibold text-slate-600">Tick each mark-scheme line your answer matches. Be strict: an examiner gives the mark only if the point is clearly there.</p>
        <ul className="mb-4 flex flex-wrap gap-2 text-xs font-bold text-slate-600">
          {['B1', 'C1', 'A1'].map((c) => <li key={c} className="flex items-center gap-1"><CodeBadge code={c} /> {CODE_HELP[c]}</li>)}
        </ul>
        <MarkScheme question={question} ticks={ticks} setTicks={setTicks} answers={answers} />
      </Frame>
    );
  }

  // done
  const s = questionScore(question, ticks);
  const idx = set.questions.indexOf(question);
  const next = set.questions[idx + 1];
  return (
    <Frame
      onExit={onExit}
      onBack={toList}
      label="Result"
      footer={<>{next && <button type="button" className="btn btn-blue" onClick={() => open(next.id)}>Next question</button>}<button type="button" className="btn btn-green" onClick={toList}>All questions</button></>}
    >
      <div className="card pop mb-4 p-6 text-center">
        <Trophy className="mx-auto mb-2 h-12 w-12 text-amber-400" aria-hidden />
        <h1 className="text-3xl font-extrabold">{s.got} / {s.total} marks</h1>
        <p className="mt-1 text-lg font-extrabold text-violet-600">{s.pct}%</p>
        <p className="mt-1 text-sm font-semibold text-slate-500">{question.title}</p>
      </div>
      {ai && <AiStatus ai={ai} />}
      <h2 className="mb-2 text-lg font-extrabold">Where your marks came from</h2>
      <MarkScheme question={question} ticks={ticks} setTicks={() => {}} answers={answers} readOnly ai={ai} />
      {question.note && <p className="mt-3 text-xs font-semibold text-slate-500">{question.note}</p>}
    </Frame>
  );
}
