import { Flame, Zap, Target, ShieldAlert, FileText, ChevronRight, Check, Trash2, BookOpen, RotateCcw, Star } from 'lucide-react';
import { Ring, SubjectBadge, ThemePicker, ICONS } from './parts.jsx';
import { CountUp } from '../components/motion.jsx';
import { hasBook } from '../textbook/available.js';

const Chip = ({ icon: Icon, tint, value, label }) => (
  <span className="flex items-center gap-1.5 rounded-full border-2 border-slate-200 bg-white px-3 py-1.5 text-sm font-bold" title={label}>
    <Icon className={`h-4 w-4 ${tint}`} aria-hidden />
    <span aria-label={`${value} ${label}`}>{value}</span>
  </span>
);

export function StatChips({ ov }) {
  const goalPct = Math.min(100, Math.round((ov.todayXp / ov.goal) * 100));
  return (
    <div className="flex flex-wrap gap-2">
      <Chip icon={Flame} tint="fill-orange-400 text-orange-500" value={ov.streak} label="day streak" />
      <Chip icon={Zap} tint="fill-amber-400 text-amber-500" value={ov.xp} label="total XP" />
      <Chip icon={Target} tint="text-emerald-600" value={`${goalPct}%`} label="of today's goal" />
    </div>
  );
}

const today = () => new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

/** Streak, XP and today's goal, written on sticky notes. */
function Stickies({ ov }) {
  const goalPct = Math.min(100, Math.round((ov.todayXp / ov.goal) * 100));
  const notes = [
    { c: 'var(--hl-yellow)', r: -2.5, big: ov.streak, small: ov.streak === 1 ? 'day in a row' : 'days in a row', icon: <Flame className={`h-5 w-5 fill-orange-400 text-orange-600 ${ov.streak > 0 ? 'flicker' : ''}`} aria-hidden /> },
    { c: 'var(--hl-pink)', r: 1.8, big: <CountUp value={ov.xp} />, small: 'XP so far', icon: <Zap className="h-5 w-5 fill-white text-[#1d2b53]" aria-hidden /> },
    { c: 'var(--hl-green)', r: -1.2, big: `${goalPct}%`, small: `of today’s ${ov.goal} XP`, icon: <Target className="h-5 w-5 text-[#1d2b53]" aria-hidden /> },
  ];
  return (
    <ul aria-label="Your streak, XP and goal" className="grid grid-cols-3 gap-3 sm:grid-cols-1 sm:gap-5 sm:pt-3">
      {notes.map((n, i) => (
        <li key={i} className="sticky rounded-sm px-3 pb-2 pt-4" style={{ background: n.c, transform: `rotate(${n.r}deg)` }}>
          {n.icon}
          <p className="mt-1 text-2xl font-extrabold leading-none sm:text-3xl">{n.big}</p>
          <p className="font-hand text-lg font-bold leading-tight">{n.small}</p>
        </li>
      ))}
    </ul>
  );
}

/** A hand-drawn tick box. */
const TickBox = ({ done }) => (
  <svg width="26" height="26" viewBox="0 0 26 26" className="shrink-0" aria-hidden>
    <path d="M3.5 4.5 Q13 3 22.5 4 Q23.5 13 22.5 22.5 Q13 23.5 3.5 22.5 Q2.5 13 3.5 4.5 Z" fill="none" stroke="var(--ink)" strokeWidth="1.8" strokeLinejoin="round" />
    {done && <path d="M6.5 13.5 L11 18.5 L21 5.5" fill="none" stroke="var(--brand)" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" className="tick-draw" />}
  </svg>
);

/** Today's revision, written as a checklist on a ruled page. The one bold thing on the screen. */
function TodayPage({ items }) {
  const done = items.filter((i) => i.done).length;
  return (
    <section aria-label="Today's revision" className="ruled overflow-hidden rounded-lg border-2 border-slate-200 pb-2 pl-[64px] pr-4 pt-2" style={{ boxShadow: '0 3px 0 var(--line)', backgroundPosition: '0 0, 0 8px' }}>
      <p className="font-hand text-[1.7rem] font-bold leading-[40px] text-brand-dark">{today()}</p>
      <h2 className="text-[1.6rem] font-extrabold leading-[40px]"><span className="hl hl-draw">Today’s revision</span></h2>
      <ul>
        {items.map((it) => (
          <li key={it.title}>
            <a href={it.href} className="group -ml-2 flex items-start gap-3 rounded-md px-2 hover:bg-[color-mix(in_srgb,var(--hl-yellow)_22%,transparent)] focus-visible:outline focus-visible:outline-4 focus-visible:outline-sky-300">
              <span className="pt-[8px]"><TickBox done={it.done} /></span>
              <span className="min-w-0 flex-1">
                <span className={`block text-[1.08rem] font-bold leading-[40px] ${it.done ? 'text-slate-500 line-through decoration-brand decoration-2' : ''}`}>{it.title}</span>
                <span className="block text-[0.95rem] leading-[40px] text-slate-500">{it.sub}</span>
              </span>
              <ChevronRight className="mt-[10px] h-5 w-5 shrink-0 text-slate-400 transition group-hover:translate-x-1" aria-hidden />
            </a>
          </li>
        ))}
      </ul>
      <p className="font-hand text-2xl font-bold leading-[40px] text-brand-dark">{done === items.length ? 'All done today. Brilliant!' : `${done} of ${items.length} done`}</p>
    </section>
  );
}

/** A subject as an exercise book: coloured cover, stitched spine, white name label. */
function ExerciseBook({ s, st, on, onPick }) {
  const Icon = ICONS[s.id];
  return (
    <li>
      <button type="button" onClick={onPick} aria-pressed={on} aria-label={`${s.title}, ${st.done} of ${st.total} lessons done${on ? ', open' : ''}`}
        className={`group relative flex h-[132px] w-full overflow-visible rounded-r-lg rounded-l-sm text-left transition-transform duration-200 focus-visible:outline focus-visible:outline-4 focus-visible:outline-sky-300 ${on ? '-translate-y-1' : 'hover:-translate-y-0.5'}`}
        style={{ background: s.color, boxShadow: on ? `0 12px 0 -6px ${s.text}, 0 16px 22px -14px rgba(20,30,70,.6)` : '0 4px 0 -1px rgba(20,30,70,.18)' }}>
        <span className="w-3 shrink-0 rounded-l-sm" style={{ background: `color-mix(in srgb, ${s.text} 80%, black)`, backgroundImage: 'repeating-linear-gradient(transparent 0 9px, rgba(255,255,255,.55) 9px 13px)', backgroundSize: '2px 100%', backgroundRepeat: 'repeat-y', backgroundPosition: 'center' }} aria-hidden />
        <span className="relative flex flex-1 flex-col p-2.5">
          {Icon && <Icon className="absolute bottom-2 right-2 h-9 w-9 text-white/35" aria-hidden />}
          <span className="block rounded-[3px] px-2 pb-1.5 pt-1 text-[#1d2b53] shadow-sm" style={{ backgroundColor: '#fff', backgroundImage: 'repeating-linear-gradient(transparent 0 19px, #d3def2 19px 20px)', backgroundPosition: '0 4px' }}>
            <span className="block text-[15px] font-extrabold leading-5">{s.shortTitle}</span>
            <span className="block font-hand text-[17px] font-bold leading-5 text-[#1b33a8]">{st.done ? `${st.done} of ${st.total} done` : `${s.code}, not started`}</span>
          </span>
          <span className="mt-auto mr-10 block h-1.5 overflow-hidden rounded-full bg-white/35"><span className="block h-full rounded-full bg-white" style={{ width: `${Math.max(st.pct, 0)}%` }} /></span>
        </span>
        {on && <span className="absolute -top-2 right-4 h-8 w-4 bg-hl-pink" style={{ clipPath: 'polygon(0 0,100% 0,100% 100%,50% 78%,0 100%)' }} aria-hidden />}
      </button>
    </li>
  );
}

export function Learn({ subjects, ov, current, setCurrent }) {
  const cur = subjects.find((s) => s.id === current) || subjects[0];
  const st = ov.subjects[cur.id];
  const last = subjects.find((s) => s.id === ov.lastSubject) || cur;
  const lastSt = ov.subjects[last.id];
  const worst = [...subjects].filter((s) => ov.subjects[s.id].mistakes > 0).sort((a, b) => ov.subjects[b.id].mistakes - ov.subjects[a.id].mistakes)[0];
  const dueSubject = [...subjects].filter((s) => ov.subjects[s.id].due > 0).sort((a, b) => ov.subjects[b.id].due - ov.subjects[a.id].due)[0];
  const goalPct = Math.min(100, Math.round((ov.todayXp / ov.goal) * 100));
  const anyStarted = subjects.some((s) => ov.subjects[s.id].started);

  const items = [
    anyStarted
      ? { title: `Continue ${last.title}`, sub: `${lastSt.done} of ${lastSt.total} lessons done`, href: last.hash, done: ov.todayXp > 0 }
      : { title: `Start ${cur.title}`, sub: 'Your first lesson takes about five minutes', href: cur.hash, done: false },
    worst
      ? { title: 'Fix your mistakes', sub: `${ov.subjects[worst.id].mistakes} to retry in ${worst.title}`, href: `${worst.hash}/mistakes`, done: false }
      : { title: 'Mistake bank is clear', sub: 'Wrong answers collect here so you can retry them', href: '#/recall', done: anyStarted },
    dueSubject
      ? { title: 'Daily review', sub: `${ov.subjects[dueSubject.id].due} questions due in ${dueSubject.title}`, href: `${dueSubject.hash}/review`, done: false }
      : { title: 'Daily review is clear', sub: 'Questions come back when they are due', href: '#/recall', done: anyStarted },
    { title: 'Reach your daily goal', sub: `${ov.todayXp} of ${ov.goal} XP today`, href: (anyStarted ? last : cur).hash, done: goalPct >= 100 },
    { title: 'Revise with notes', sub: `A cheat sheet for ${cur.title}`, href: `${cur.hash}/notes`, done: false },
  ];

  return (
    <>
      <div className="mt-5 grid gap-6 sm:grid-cols-[minmax(0,1fr)_9.5rem] sm:items-start lg:grid-cols-[minmax(0,1fr)_11rem] xl:grid-cols-[minmax(0,1.4fr)_11rem_minmax(0,1fr)]">
        <div className="sm:order-2"><Stickies ov={ov} /></div>
        <div className="sm:order-1"><TodayPage items={items} /></div>
        <div className="sm:order-3 sm:col-span-2 xl:col-span-1">
      <section aria-label={cur.title} className="card overflow-hidden border-l-[10px] p-4" style={{ borderLeftColor: cur.color }}>
        <div className="flex items-center gap-4">
          <Ring pct={st.pct} color={cur.color} size={60} stroke={6}><span className="text-sm font-extrabold">{st.pct}%</span></Ring>
          <div className="min-w-0 flex-1">
            <h3 className="text-xl font-extrabold leading-tight">{cur.title}</h3>
            <p className="text-sm text-slate-500">Syllabus {cur.code}, {st.done} of {st.total} lessons done</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <a href={cur.hash} className="btn btn-green flex-1 !py-2.5">{st.started ? `Continue ${cur.shortTitle}` : 'Start learning'}</a>
          <a href={`${cur.hash}/notes`} className="btn btn-ghost !px-3 !py-2.5"><FileText className="h-4 w-4" aria-hidden /> Notes</a>
          {hasBook(cur.id) && <a href={`#/book/${cur.id}`} className="btn btn-ghost !px-3 !py-2.5"><BookOpen className="h-4 w-4" aria-hidden /> Textbook</a>}
        </div>
      </section>
        </div>
      </div>

      <h2 className="mb-3 mt-8 text-xl font-extrabold">Your exercise books</h2>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {subjects.map((s) => <ExerciseBook key={s.id} s={s} st={ov.subjects[s.id]} on={s.id === cur.id} onPick={() => setCurrent(s.id)} />)}
      </ul>

    </>
  );
}

export function Recall({ subjects, ov }) {
  const list = subjects.filter((s) => ov.subjects[s.id].mistakes > 0).sort((a, b) => ov.subjects[b.id].mistakes - ov.subjects[a.id].mistakes);
  const total = list.reduce((n, s) => n + ov.subjects[s.id].mistakes, 0);
  const dueList = subjects.filter((s) => ov.subjects[s.id].due > 0).sort((a, b) => ov.subjects[b.id].due - ov.subjects[a.id].due);
  const dueTotal = dueList.reduce((n, s) => n + ov.subjects[s.id].due, 0);
  const weak = subjects.flatMap((s) => ov.subjects[s.id].weak.map((l) => ({ ...l, subject: s }))).sort((a, b) => a.pct - b.pct).slice(0, 6);
  return (
    <>
      <h2 className="mt-4 text-2xl font-extrabold lg:hidden">Recall</h2>
      <p className="text-sm font-semibold text-slate-500">Retrying questions you got wrong is one of the quickest ways to improve. Your mistake bank collects them.</p>
      <div className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-5">
      <div>
      <section className="card mt-4 p-4" aria-label="Daily review">
        <h3 className="text-lg font-extrabold"><RotateCcw className="mr-1 inline h-5 w-5 text-brand-dark" aria-hidden />Daily review</h3>
        {dueList.length === 0 ? (
          <p className="mt-1 text-sm font-semibold text-slate-500">Nothing is due. Every question you answer comes back at the right moment: a day later if you missed it, then 3, 7, 14, 30 and 60 days when you get it right.</p>
        ) : (
          <>
            <p className="mt-1 text-sm font-semibold text-slate-500">{dueTotal} question{dueTotal === 1 ? '' : 's'} due. Ten at a time keeps it quick.</p>
            <ul className="mt-2 space-y-2">
              {dueList.map((s) => (
                <li key={s.id}>
                  <a href={`${s.hash}/review`} className="flex items-center gap-3 rounded-2xl border-2 border-slate-200 p-2 transition hover:bg-slate-50 focus-visible:outline focus-visible:outline-4 focus-visible:outline-sky-300">
                    <SubjectBadge subject={s} size={36} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-extrabold leading-tight">{s.title}</span>
                      <span className="block text-sm font-semibold text-slate-500">{ov.subjects[s.id].due} due</span>
                    </span>
                    <span className="btn btn-green !px-3 !py-1.5 text-xs">Review</span>
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
      <section className="card mt-3 p-4" aria-label="Weakest lessons">
        <h3 className="text-lg font-extrabold"><Target className="mr-1 inline h-5 w-5 text-brand-dark" aria-hidden />Weakest lessons</h3>
        {weak.length === 0 ? (
          <p className="mt-1 text-sm font-semibold text-slate-500">Once you have answered a few questions in a lesson, the ones you find hardest are listed here so you know what to revise first.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {weak.map((l) => (
              <li key={`${l.subject.id}-${l.id}`}>
                <a href={l.subject.hash} className="flex items-center gap-3 rounded-2xl p-1 transition hover:bg-slate-50 focus-visible:outline focus-visible:outline-4 focus-visible:outline-sky-300">
                  <SubjectBadge subject={l.subject} size={32} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2"><span className="truncate text-sm font-extrabold">{l.title}</span><span className="shrink-0 text-xs font-bold text-rose-600">{l.pct}% right</span></span>
                    <span className="mt-1 block h-2 overflow-hidden rounded-full bg-slate-200"><span className="block h-full rounded-full bg-rose-500" style={{ width: `${l.pct}%` }} /></span>
                    <span className="block text-xs font-semibold text-slate-500">{l.subject.title}, {l.right} of {l.attempts} right first time</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
      </div>
      <div>
      {list.length === 0 ? (
        <div className="card mt-4 p-6 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-100 text-emerald-600"><Check className="h-7 w-7" aria-hidden /></span>
          <h3 className="mt-3 text-xl font-extrabold">Nothing to review</h3>
          <p className="mt-1 text-sm font-semibold text-slate-500">Questions you miss will appear here, ready to retry.</p>
          <a href="#/" className="btn btn-green mt-4">Go to lessons</a>
        </div>
      ) : (
        <>
          <p className="mt-3 text-sm font-extrabold text-slate-600">{total} question{total === 1 ? '' : 's'} to review</p>
          <ul className="mt-2 space-y-2">
            {list.map((s) => (
              <li key={s.id}>
                <a href={`${s.hash}/mistakes`} className="card flex items-center gap-3 p-3 transition hover:bg-slate-50 focus-visible:outline focus-visible:outline-4 focus-visible:outline-sky-300">
                  <SubjectBadge subject={s} size={40} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-extrabold leading-tight">{s.title}</span>
                    <span className="block text-sm font-semibold text-slate-500">{ov.subjects[s.id].mistakes} to review</span>
                  </span>
                  <span className="btn btn-green !px-3 !py-1.5 text-xs">Retry</span>
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="card mt-4 p-4">
        <h3 className="text-lg font-extrabold"><BookOpen className="mr-1 inline h-5 w-5 text-brand-dark" aria-hidden />How recall works</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm font-medium text-slate-600">
          <li>Try to answer before you look at the notes.</li>
          <li>Retry mistakes the next day, then a week later.</li>
          <li>A question leaves the bank once you answer it correctly.</li>
        </ul>
      </div>
      </div>
      </div>
    </>
  );
}

export function NotesTab({ subjects, ov }) {
  return (
    <>
      <h2 className="mt-4 text-2xl font-extrabold lg:hidden">Printable notes</h2>
      <p className="text-sm font-semibold text-slate-500">Pick a subject, choose the chapters you want, then print or save an A4 cheat sheet with diagrams, formulae, tips and a self-test.</p>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {subjects.map((s) => (
          <li key={s.id}>
            <a href={`${s.hash}/notes`} className="card flex items-center gap-3 p-3 transition hover:bg-slate-50 focus-visible:outline focus-visible:outline-4 focus-visible:outline-sky-300">
              <SubjectBadge subject={s} size={40} />
              <span className="min-w-0 flex-1">
                <span className="block font-extrabold leading-tight">{s.title}</span>
                <span className="block text-sm font-semibold text-slate-500">Syllabus {s.code}, {ov.subjects[s.id].total} lessons</span>
              </span>
              <ChevronRight className="h-5 w-5 text-slate-400" aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

export function Progress({ subjects, ov, onReset }) {
  const totalDone = subjects.reduce((n, s) => n + ov.subjects[s.id].done, 0);
  const totalLessons = subjects.reduce((n, s) => n + ov.subjects[s.id].total, 0);
  const stars = subjects.reduce((n, s) => n + ov.subjects[s.id].stars, 0);
  const goalPct = Math.min(100, Math.round((ov.todayXp / ov.goal) * 100));
  const NOTE = { 'Day streak': ['var(--hl-yellow)', -2], 'Total XP': ['var(--hl-pink)', 1.5], 'Lessons done': ['var(--hl-green)', -1], 'Stars earned': ['var(--hl-blue)', 2] };
  return (
    <>
      <h2 className="mt-4 text-2xl font-extrabold lg:hidden">Progress</h2>
      <section className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4" aria-label="Totals">
        {[
          [Flame, 'fill-orange-400 text-orange-500', ov.streak, 'Day streak'],
          [Zap, 'fill-amber-400 text-amber-500', ov.xp, 'Total XP'],
          [BookOpen, 'text-[#1d2b53]', `${totalDone}/${totalLessons}`, 'Lessons done'],
          [Star, 'fill-yellow-400 text-yellow-500', stars, 'Stars earned'],
        ].map(([Icon, tint, v, l]) => (
          <div key={l} className="sticky rounded-sm px-3 pb-2 pt-4 text-[#1d2b53]" style={{ background: NOTE[l][0], transform: `rotate(${NOTE[l][1]}deg)` }}>
            <Icon className={`h-5 w-5 ${tint}`} aria-hidden />
            <p className="mt-1 text-2xl font-extrabold leading-none">{v}</p>
            <p className="font-hand text-lg font-bold leading-tight">{l}</p>
          </div>
        ))}
      </section>
      <div className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-5">
      <div>
      <section className="card mt-5 p-4" aria-label="Daily goal">
        <div className="flex items-baseline justify-between"><h3 className="text-lg font-extrabold">Daily goal</h3><span className="text-sm font-bold text-slate-500">{ov.todayXp}/{ov.goal} XP</span></div>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={goalPct} aria-label="Daily XP goal">
          <div className="h-full rounded-full bg-brand transition-all duration-700" style={{ width: `${goalPct}%` }} />
        </div>
        <p className="mt-1 text-xs font-semibold text-slate-500">{goalPct >= 100 ? 'Goal reached. Great work!' : `${ov.goal - ov.todayXp} XP to go. Answer questions in any subject to earn XP.`}</p>
      </section>
      </div>
      <section className="card mt-5 p-4" aria-label="Subjects">
        <h3 className="text-lg font-extrabold">By subject</h3>
        <ul className="mt-2 space-y-3">
          {subjects.map((s) => {
            const st = ov.subjects[s.id];
            return (
              <li key={s.id}>
                <a href={s.hash} className="flex items-center gap-3 rounded-xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-sky-300">
                  <SubjectBadge subject={s} size={32} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2"><span className="truncate text-sm font-extrabold">{s.title}</span><span className="shrink-0 text-xs font-bold text-slate-500">{st.done}/{st.total}</span></span>
                    <span className="mt-1 block h-2 overflow-hidden rounded-full bg-slate-200"><span className="block h-full rounded-full" style={{ width: `${st.pct}%`, background: s.color }} /></span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </section>
      </div>
      <section className="card mt-5 p-4 lg:max-w-xl" aria-label="Settings">
        <h3 className="text-lg font-extrabold">Settings</h3>
        <p className="mb-2 mt-1 text-sm font-semibold text-slate-500">Theme</p>
        <ThemePicker />
        <button
          type="button"
          onClick={onReset}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-rose-200 px-4 py-2.5 text-sm font-extrabold text-rose-600 hover:bg-rose-50"
        >
          <Trash2 className="h-4 w-4" aria-hidden /> Reset all progress
        </button>
        <p className="mt-2 text-center text-xs font-semibold text-slate-500">Progress is saved on this device only.</p>
      </section>
    </>
  );
}
