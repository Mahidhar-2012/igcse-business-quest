import { useEffect, useRef } from 'react';
import { Lock, Check, Star, Crown, Swords, Play, FileText, Dumbbell } from 'lucide-react';

export const UNIT_COLORS = {
  emerald: '#10b981',
  sky: '#0ea5e9',
  rose: '#f43f5e',
  amber: '#f59e0b',
  violet: '#8b5cf6',
  teal: '#14b8a6',
  indigo: '#6366f1',
};

export function ProgressRing({ value, color, size = 64, stroke = 7, children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--sl-200)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (c * value) / 100}
          style={{ transition: 'stroke-dashoffset .6s ease' }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-sm font-extrabold">{children}</div>
    </div>
  );
}

const Stars = ({ n, size = 'h-4 w-4' }) => (
  <span className="inline-flex" aria-label={`${n} of 3 stars`}>
    {[1, 2, 3].map((i) => (
      <Star key={i} className={`${size} ${i <= n ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} aria-hidden />
    ))}
  </span>
);

export default function UnitDashboard({ state, unitStats, isSubUnlocked, activeUnitId, onSelectUnit, onStartSub, onStartBoss, onStartExam, onStartPaper, onPractiseSub, units, heading = 'IGCSE Business 0264', gradient = 'from-emerald-700 to-emerald-600' }) {
  const unit = units.find((u) => u.id === activeUnitId) || units[0];
  const pathRef = useRef(null);
  const lastUnit = useRef(activeUnitId);

  useEffect(() => {
    // only scroll when the user actually switches unit (robust to StrictMode double effects)
    if (lastUnit.current === activeUnitId) return;
    lastUnit.current = activeUnitId;
    pathRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [activeUnitId]);

  const totalSubs = units.reduce((n, u) => n + u.submodules.length, 0);
  const doneSubs = units.reduce((n, u) => n + unitStats[u.id].subsDone, 0);
  const overall = Math.round(
    (units.reduce((n, u) => n + u.submodules.reduce((m, s) => m + (state.subs[s.id]?.stars || 0), 0), 0) / (totalSubs * 3)) * 100,
  );

  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-5xl px-4 pb-16 pt-6 outline-none xl:max-w-6xl lg:px-8">
      <section className={`relative mb-8 flex overflow-hidden rounded-r-xl rounded-l-sm bg-gradient-to-br ${gradient}`} style={{ boxShadow: '0 6px 0 -2px rgba(20,30,70,.25)' }}>
        <span className="w-4 shrink-0" style={{ background: 'rgba(0,0,0,.28)', backgroundImage: 'repeating-linear-gradient(transparent 0 11px, rgba(255,255,255,.55) 11px 16px)', backgroundSize: '2px 100%', backgroundRepeat: 'repeat-y', backgroundPosition: 'center' }} aria-hidden />
        <div className="flex-1 p-5 sm:p-6">
          <div className="max-w-md rounded-md px-4 pb-3 pt-2 text-[#1d2b53]" style={{ backgroundColor: '#fff', backgroundImage: 'repeating-linear-gradient(transparent 0 31px, #d3def2 31px 32px)', backgroundPosition: '0 8px' }}>
            <h1 className="text-2xl font-extrabold leading-[32px] sm:text-[1.7rem]">{heading}</h1>
            <p className="font-hand text-xl font-bold leading-[32px] text-[#1b33a8]">{doneSubs} of {totalSubs} lessons done, {overall}% mastered</p>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#eaf0fb]" role="progressbar" aria-valuenow={overall} aria-valuemin={0} aria-valuemax={100} aria-label="Overall mastery">
              <div className="h-full rounded-full bg-[#2445d6] transition-all duration-700" style={{ width: `${overall}%` }} />
            </div>
          </div>
        </div>
      </section>

      <h2 className="mb-3 text-xl font-extrabold">Choose a unit</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {units.map((u, ui) => {
          const st = unitStats[u.id];
          const active = u.id === unit.id;
          const uc = UNIT_COLORS[u.color];
          return (
            <button
              key={u.id}
              type="button"
              onClick={() => onSelectUnit(u.id)}
              aria-pressed={active}
              className={`card group relative flex flex-col items-center gap-2 overflow-hidden p-4 pt-5 text-center transition hover:border-slate-300 focus-visible:outline focus-visible:outline-4 focus-visible:outline-sky-300 ${
                active ? 'ring-4 ring-offset-2 ring-offset-[var(--page)]' : ''
              }`}
              style={active ? { borderColor: uc, '--tw-ring-color': uc + '55' } : undefined}
            >
              <span className="absolute inset-x-0 top-0 h-1.5" style={{ background: uc }} aria-hidden />
              <ProgressRing value={st.mastery} color={uc} size={72}>
                <span className="text-2xl">{u.emoji}</span>
              </ProgressRing>
              <span className="text-xs font-bold text-slate-500">Unit {u.number}</span>
              <span className="text-sm font-extrabold leading-tight">{u.title}</span>
              <span className="flex items-center gap-2 text-xs font-bold text-slate-500">
                {st.subsDone} of {st.total} lessons, {st.mastery}%
                {st.crown > 0 && <Crown className="h-4 w-4 fill-amber-400 text-amber-500" aria-label="Boss defeated" />}
              </span>
            </button>
          );
        })}
      </div>

      <section ref={pathRef} className="mt-10 scroll-mt-24" aria-label={`Unit ${unit.number} skill path`}>
        <div className="mb-6 flex items-center gap-3">
          <span className="grid h-16 w-16 place-items-center rounded-2xl text-4xl" style={{ background: `color-mix(in srgb, ${UNIT_COLORS[unit.color]} 22%, var(--surface))` }} aria-hidden>{unit.emoji}</span>
          <div>
            <p className="text-sm font-bold text-slate-500">Unit {unit.number}</p>
            <h2 className="text-2xl font-extrabold">{unit.title}</h2>
          </div>
        </div>

        <ol className="relative mx-auto flex max-w-md flex-col gap-6">
          {unit.submodules.map((sub, i) => {
            const rec = state.subs[sub.id];
            const unlocked = isSubUnlocked(unit, i);
            const isNext = unlocked && !rec?.done && unit.submodules.findIndex((s) => !state.subs[s.id]?.done) === i;
            const offset = [0, 40, 0, -40][i % 4];
            const color = UNIT_COLORS[unit.color];
            return (
              <li key={sub.id} className="flex items-center gap-4 sm:[transform:translateX(var(--x))]" style={{ '--x': `${offset}px` }}>
                <button
                  type="button"
                  disabled={!unlocked}
                  onClick={() => onStartSub(unit, sub)}
                  aria-label={`${sub.title}${rec?.done ? `, completed with ${rec.stars} stars` : isNext ? ', next up' : unlocked ? ', start' : ', locked'}`}
                  className={`grid h-20 w-20 shrink-0 ${isNext ? 'pulse-ring' : ''} place-items-center rounded-full border-b-8 text-white transition duration-200 enabled:hover:scale-105 active:translate-y-1 active:border-b-4 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-sky-300`}
                  style={{
                    '--ring': color + 'aa',
                    background: unlocked ? color : 'var(--sl-300)',
                    borderColor: unlocked ? `color-mix(in srgb, ${color} 70%, black)` : 'var(--sl-400)',
                    
                  }}
                >
                  {!unlocked ? <Lock className="h-8 w-8" /> : rec?.done ? <Check className="h-10 w-10" strokeWidth={4} /> : <Play className="h-9 w-9 fill-white" />}
                </button>
                <div className="min-w-0">
                  {isNext && <span className="hl mb-1 inline-block font-hand text-xl font-bold leading-6">Next up</span>}
                  <p className="font-extrabold leading-tight">{sub.title}</p>
                  <p className="text-xs font-bold text-slate-500">
                    Syllabus {sub.syllabus} · {sub.cards.length} bytes ·{' '}
                    {sub.challenges.length + sub.cards.reduce((n, c) => n + c.tests.length, 0) === 0
                      ? 'notes only, no questions'
                      : `${sub.cards.reduce((n, c) => n + c.tests.length, 0) + Math.min(6, sub.challenges.length)} questions`}
                  </p>
                  {rec?.done && <Stars n={rec.stars} />}
                  {rec?.done && onPractiseSub && (sub.challenges.length + sub.cards.reduce((n, c) => n + c.tests.length, 0)) > 0 && (
                    <button type="button" onClick={() => onPractiseSub(sub)} className="mt-1 inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-1 text-xs font-extrabold text-sky-800 hover:bg-sky-200">
                      <Dumbbell className="h-3.5 w-3.5" aria-hidden /> Practise
                    </button>
                  )}
                </div>
              </li>
            );
          })}
          {unit.submodules.some((s) => s.challenges.length || s.cards.some((c) => c.tests.length)) && (
          <li
            className="flex items-center gap-4 sm:[transform:translateX(var(--x))]"
            style={{ '--x': `${[0, 40, 0, -40][unit.submodules.length % 4]}px` }}
          >
            {(() => {
              const open = state.openAll || unitStats[unit.id].allDone;
              return (
                <>
                  <button
                    type="button"
                    disabled={!open}
                    onClick={() => onStartBoss(unit)}
                    aria-label={`Unit ${unit.number} mega quiz${open ? '' : ', locked until every lesson is complete'}`}
                    className="grid h-20 w-20 shrink-0 place-items-center rounded-full border-b-8 text-white transition duration-200 enabled:hover:scale-105 active:translate-y-1 active:border-b-4 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-sky-300"
                    style={{ background: open ? '#e11d48' : '#cbd5e1', borderColor: open ? '#9f1239' : '#94a3b8' }}
                  >
                    {open ? <Swords className="h-9 w-9" /> : <Lock className="h-8 w-8" />}
                  </button>
                  <div>
                    <p className="font-extrabold">Unit {unit.number} Mega Quiz</p>
                    <p className="text-xs font-bold text-slate-500">{unit.submodules.length * 5} questions · 5 from every lesson</p>
                    {unitStats[unit.id].crown > 0 && <Stars n={unitStats[unit.id].crown} />}
                  </div>
                </>
              );
            })()}
          </li>
          )}
          {(unit.papers || []).map((paper, pi) => {
            const best = state.exams?.[paper.id];
            const offset = [0, 40, 0, -40][(unit.submodules.length + 1 + pi) % 4];
            return (
              <li key={paper.id} className="flex items-center gap-4 sm:[transform:translateX(var(--x))]" style={{ '--x': `${offset}px` }}>
                <button
                  type="button"
                  onClick={() => onStartPaper(unit, paper)}
                  aria-label={paper.kind === 'structured' ? `${paper.title}, Cambridge-style` : `${paper.title}, past paper questions`}
                  className="grid h-20 w-20 shrink-0 place-items-center rounded-full border-b-8 text-white transition duration-200 enabled:hover:scale-105 active:translate-y-1 active:border-b-4 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-sky-300"
                  style={{ background: '#7c3aed', borderColor: '#5b21b6' }}
                >
                  <FileText className="h-9 w-9" />
                </button>
                <div>
                  <p className="font-extrabold">{paper.kind === 'structured' ? 'Cambridge-style questions' : paper.kind === 'written' ? 'Written exam questions' : 'Past paper practice'}</p>
                  <p className="text-xs font-bold text-slate-500">{paper.kind === 'structured' ? `${paper.questions.length} multi-part questions with a full mark scheme` : <>{paper.title} · {paper.round ? `${paper.round} random of ${paper.ids.length}` : paper.ids.length} {paper.kind === 'written' ? 'written questions, self-marked' : 'exam questions with diagrams'}</>}</p>
                  {best > 0 && <p className="text-xs font-extrabold text-violet-600">Best: {best}%</p>}
                </div>
              </li>
            );
          })}
          {(unit.exams || []).map((exam, ei) => {
            const open = state.openAll || unitStats[unit.id].allDone;
            const best = state.exams?.[exam.id];
            const offset = [0, 40, 0, -40][(unit.submodules.length + 1 + ei) % 4];
            const marks = exam.questions.reduce((n, q) => n + q.parts.reduce((m, p) => m + p.marks, 0), 0);
            return (
              <li key={exam.id} className="flex items-center gap-4 sm:[transform:translateX(var(--x))]" style={{ '--x': `${offset}px` }}>
                <button
                  type="button"
                  disabled={!open}
                  onClick={() => onStartExam(unit, exam)}
                  aria-label={`${exam.title}${open ? '' : ', locked until every lesson is complete'}`}
                  className="grid h-20 w-20 shrink-0 place-items-center rounded-full border-b-8 text-white transition duration-200 enabled:hover:scale-105 active:translate-y-1 active:border-b-4 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-sky-300"
                  style={{ background: open ? '#7c3aed' : '#cbd5e1', borderColor: open ? '#5b21b6' : '#94a3b8' }}
                >
                  {open ? <FileText className="h-9 w-9" /> : <Lock className="h-8 w-8" />}
                </button>
                <div>
                  <p className="font-extrabold">{exam.paper === 1 ? 'Paper 1 practice' : 'Paper 2 case study'}</p>
                  <p className="text-xs font-bold text-slate-500">{exam.title} · {marks} marks · written, self-marked</p>
                  {best > 0 && <p className="text-xs font-extrabold text-violet-600">Best: {best}%</p>}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </main>
  );
}
