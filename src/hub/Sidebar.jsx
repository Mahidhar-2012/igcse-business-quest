// The left column on laptops and desktops: get anywhere in one click. Hidden on phones, where the bottom bar does this job.
import { useMemo } from 'react';
import { House, Brain, FileText, ChartColumn, School, BookOpen, ShieldAlert, Layers, ClipboardList } from 'lucide-react';
import { Logo, ThemeButton, ICONS } from './parts.jsx';
import AccountButton from './Account.jsx';
import { loadOverview } from '../lib/overview.js';
import { cloudEnabled } from '../lib/cloud.js';
import { hasBook } from '../textbook/available.js';

const MAIN = [
  ['learn', 'Today', House, '#/'],
  ['recall', 'Recall and mistakes', Brain, '#/recall'],
  ['notes', 'Notes and cheat sheets', FileText, '#/notes'],
  ...(cloudEnabled ? [['classes', 'My classes', School, '#/classes']] : []),
  ['progress', 'Progress', ChartColumn, '#/progress'],
];

const Item = ({ href, on, children, sub }) => (
  <a href={href} aria-current={on ? 'page' : undefined}
    className={`flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 py-1.5 font-semibold transition focus-visible:outline focus-visible:outline-4 focus-visible:outline-sky-300 ${sub ? 'text-[0.92rem]' : ''} ${
      on ? 'bg-brand-soft font-bold text-brand-dark' : 'text-slate-600 hover:bg-slate-100 hover:text-ink'
    }`}>
    {children}
  </a>
);

/** route: the parsed hash from App ({ tab } | { subject, deep } | { book: [...] }). */
export default function Sidebar({ route, subjects }) {
  const ov = useMemo(loadOverview, [route]); // refresh the percentages whenever the student moves
  const activeSubject = route.subject || (route.book && route.book[0]) || null;
  const deep = route.deep || '';

  return (
    <aside aria-label="Navigation" className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r-2 border-slate-200 bg-white lg:flex">
      <a href="#/" className="flex items-center gap-2.5 px-4 pb-3 pt-4 focus-visible:outline focus-visible:outline-4 focus-visible:outline-sky-300">
        <Logo size={34} />
        <span className="text-lg font-extrabold leading-none">IGCSE Quest</span>
      </a>

      <nav aria-label="Main" className="px-2">
        <ul className="space-y-0.5">
          {MAIN.map(([id, label, Icon, href]) => (
            <li key={id}><Item href={href} on={!activeSubject && route.tab === id}><Icon className="h-[18px] w-[18px] shrink-0" aria-hidden />{label}</Item></li>
          ))}
        </ul>
      </nav>

      <nav aria-label="Subjects" className="mt-4 min-h-0 flex-1 overflow-y-auto border-t-2 border-slate-200 px-2 pb-3 pt-3">
        <p className="px-2.5 pb-1.5 font-hand text-xl font-bold text-brand-dark">Exercise books</p>
        <ul className="space-y-0.5">
          {subjects.map((s) => {
            const on = activeSubject === s.id;
            const st = ov.subjects[s.id];
            const Icon = ICONS[s.id];
            return (
              <li key={s.id}>
                <Item href={s.hash} on={on && !route.book && !deep}>
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-[4px] text-white" style={{ background: s.color, boxShadow: `inset 3px 0 0 color-mix(in srgb, ${s.text} 75%, black)` }}>
                    {Icon && <Icon className="h-3.5 w-3.5" aria-hidden />}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{s.title}</span>
                  <span className="text-xs font-bold text-slate-400">{st ? `${st.pct}%` : ''}</span>
                </Item>
                {on && (
                  <ul className="mb-1 ml-[1.35rem] mt-0.5 space-y-0.5 border-l-2 pl-2" style={{ borderColor: s.color }}>
                    <li><Item sub href={s.hash} on={!route.book && !deep}><Layers className="h-4 w-4" aria-hidden /> Lessons</Item></li>
                    <li><Item sub href={`${s.hash}/notes`} on={deep === 'notes'}><FileText className="h-4 w-4" aria-hidden /> Notes</Item></li>
                    {s.id === 'english' && <li><Item sub href="#/english/papers" on={deep === 'papers'}><ClipboardList className="h-4 w-4" aria-hidden /> Practice papers</Item></li>}
                    {hasBook(s.id) && <li><Item sub href={`#/book/${s.id}`} on={!!route.book}><BookOpen className="h-4 w-4" aria-hidden /> Textbook</Item></li>}
                    {s.kind !== 'notes' && <li><Item sub href={`${s.hash}/mistakes`} on={deep === 'mistakes'}><ShieldAlert className="h-4 w-4" aria-hidden /> Mistakes{st && st.mistakes ? ` (${st.mistakes})` : ''}</Item></li>}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="flex items-center gap-1 border-t-2 border-slate-200 px-3 py-2">
        <AccountButton />
        <ThemeButton />
        <span className="ml-auto text-xs font-semibold text-slate-400">{ov.xp} XP</span>
      </div>
    </aside>
  );
}
