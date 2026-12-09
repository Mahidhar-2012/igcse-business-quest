import { useState } from 'react';
import { Zap, Flame, Volume2, VolumeX, ShieldAlert, Settings, Unlock, Trash2, BookText, LayoutGrid, FileText, FlaskConical } from 'lucide-react';
import { UNIT_COLORS, ProgressRing } from './UnitDashboard.jsx';

export default function Header({ state, unitStats, activeUnitId, onSelectUnit, onOpenMistakes, onOpenGlossary, onOpenNotes, onOpenDemos, onHome, onToggle, onReset, showUnits, courseUnits, title = 'Business Quest' }) {
  const [menu, setMenu] = useState(false);
  const active = courseUnits.find((u) => u.id === activeUnitId);

  return (
    <header className="glass sticky top-0 z-30 border-b-2 border-slate-200">
      <div className="mx-auto flex max-w-5xl items-center gap-1 px-3 py-1.5 sm:gap-2 sm:px-4 xl:max-w-6xl lg:px-8">
        {onHome && (
          <button
            type="button"
            onClick={onHome}
            aria-label="Back to all subjects"
            title="All subjects"
            className="icon-btn"
          >
            <LayoutGrid className="h-5 w-5" />
          </button>
        )}
        <span className="hidden text-lg font-extrabold text-brand-dark sm:block">{title}</span>
        {active && (
          <span className="hidden whitespace-nowrap rounded-full px-3 py-1 text-xs font-extrabold text-white sm:inline" style={{ background: `color-mix(in srgb, ${UNIT_COLORS[active.color]} 68%, black)` }}>
            Unit {active.number}<span className="hidden sm:inline">: {active.short}</span>
          </span>
        )}
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <span className="flex items-center gap-1 rounded-xl px-1.5 py-1 font-extrabold text-orange-700" title="Daily study streak">
            <Flame className="h-5 w-5 fill-orange-400" aria-hidden />
            <span aria-label={`${state.streak} day streak`}>{state.streak}</span>
          </span>
          <span className="flex items-center gap-1 rounded-xl px-1.5 py-1 font-extrabold text-amber-700" title={`Today: ${state.todayXp} XP`}>
            <Zap className="h-5 w-5 fill-amber-400" aria-hidden />
            <span aria-label={`${state.xp} total XP`}>{state.xp}</span>
          </span>
          <button
            type="button"
            onClick={onOpenMistakes}
            aria-label={`Mistake bank, ${state.mistakes.length} questions`}
            className="icon-btn relative !text-rose-500 hover:!bg-rose-50"
          >
            <ShieldAlert className="h-5 w-5" />
            {state.mistakes.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[11px] font-extrabold text-white">
                {state.mistakes.length}
              </span>
            )}
          </button>
          {onOpenDemos && <button
            type="button"
            onClick={onOpenDemos}
            aria-label="Live demonstrations"
            title="Live demos"
            className="icon-btn !text-indigo-600 hover:!bg-indigo-50"
          >
            <FlaskConical className="h-5 w-5" />
          </button>}
          {onOpenNotes && <button
            type="button"
            onClick={onOpenNotes}
            aria-label="Printable notes and cheat sheets"
            title="Printable notes"
            className="icon-btn !text-sky-600 hover:!bg-sky-50"
          >
            <FileText className="h-5 w-5" />
          </button>}
          {onOpenGlossary && <button
            type="button"
            onClick={onOpenGlossary}
            aria-label="Open glossary of key terms"
            className="icon-btn !text-amber-500 hover:!bg-amber-50"
          >
            <BookText className="h-5 w-5" />
          </button>}
          <button
            type="button"
            onClick={() => onToggle('sound')}
            aria-pressed={state.sound}
            aria-label={state.sound ? 'Mute sounds' : 'Unmute sounds'}
            className="icon-btn"
          >
            {state.sound ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </button>
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenu((m) => !m)}
              aria-expanded={menu}
              aria-label="Settings"
              className="icon-btn"
            >
              <Settings className="h-5 w-5" />
            </button>
            {menu && (
              <div className="pop absolute right-0 mt-2 w-64 rounded-2xl border-2 border-slate-200 bg-white p-2 shadow-xl">
                <button type="button" onClick={() => onToggle('openAll')} className="flex w-full items-center gap-2 rounded-xl p-3 text-left text-sm font-bold hover:bg-slate-50">
                  <Unlock className="h-4 w-4" aria-hidden />
                  <span className="flex-1">Cram mode: unlock all lessons</span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${state.openAll ? 'bg-brand text-white' : 'bg-slate-200 text-slate-500'}`}>{state.openAll ? 'ON' : 'OFF'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Reset ALL progress, XP, streak and mistakes?')) onReset();
                    setMenu(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-xl p-3 text-left text-sm font-bold text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden /> Reset progress
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {showUnits && (
        <nav aria-label="Jump to unit" className="border-t border-slate-100">
          <ul className="mx-auto flex max-w-5xl gap-2 overflow-x-auto px-4 py-2 xl:max-w-6xl lg:px-8">
            {courseUnits.map((u) => (
              <li key={u.id}>
                <button
                  type="button"
                  onClick={() => onSelectUnit(u.id)}
                  aria-current={u.id === activeUnitId ? 'true' : undefined}
                  className={`flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border-2 px-3 py-1 text-sm font-extrabold transition focus-visible:outline focus-visible:outline-4 focus-visible:outline-sky-300 ${
                    u.id === activeUnitId ? 'text-white' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                  style={u.id === activeUnitId ? { background: `color-mix(in srgb, ${UNIT_COLORS[u.color]} 68%, black)`, borderColor: `color-mix(in srgb, ${UNIT_COLORS[u.color]} 68%, black)` } : undefined}
                >
                  <span aria-hidden>{u.emoji}</span> U{u.number}
                  <span className={`text-xs ${u.id === activeUnitId ? 'text-white' : 'text-slate-500'}`}>{unitStats[u.id].mastery}%</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
