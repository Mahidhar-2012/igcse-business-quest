import { Fragment } from 'react';
import { BookOpen, Sparkles, Sigma } from 'lucide-react';
import Figure from '../components/Figure.jsx';

/** **bold** key terms and {{phrase}} highlights. */
function Rich({ text }) {
  return text.split(/(\*\*[^*]+\*\*|\{\{.*?\}\})/g).filter(Boolean).map((part, i) => {
    if (part.startsWith('**')) return <mark key={i} className="hl-term !cursor-auto">{part.slice(2, -2)}</mark>;
    if (part.startsWith('{{')) return <strong key={i} className="font-extrabold text-ink">{part.slice(2, -2)}</strong>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

export default function PhysicsCard({ card, no, of, recap, hasPractice }) {
  const hasTest = (card.tests?.length || 0) > 0;
  return (
    <div className="pop">
      <div className="page-band">
        <p className="flex items-center gap-2 font-hand text-[1.35rem] font-bold leading-none text-brand-dark">
          {recap ? <Sparkles className="h-4 w-4" aria-hidden /> : <BookOpen className="h-4 w-4" aria-hidden />}
          {recap ? (hasPractice ? 'Recap, then a practice round' : 'Recap') : hasTest ? `Page ${no} of ${of}: read it, then you’ll be tested` : `Page ${no} of ${of}`}
        </p>
        <h2 className="mt-1.5 text-2xl font-extrabold leading-tight sm:text-[1.7rem]">{card.title}</h2>
      </div>

      {card.fig && !card.figAfter && <Figure fig={card.fig} />}
      <ul className="space-y-3.5 text-lg font-medium leading-relaxed text-ink">
        {card.points.map((p) => (
          <li key={p} className="flex gap-3">
            <svg width="14" height="14" viewBox="0 0 14 14" className="mt-[0.55rem] shrink-0" aria-hidden><path d="M2 7.5 Q7 5.5 12 7" fill="none" stroke="var(--brand)" strokeWidth="2.6" strokeLinecap="round" /></svg>
            <span><Rich text={p} /></span>
          </li>
        ))}
      </ul>
      {card.fig && card.figAfter && <Figure fig={card.fig} />}

      {card.eq?.length > 0 && (
        <aside className="mt-6 inline-block min-w-[60%] rounded-md border-[2.5px] border-brand p-4 pt-3" style={{ transform: 'rotate(-0.4deg)' }} aria-label="Equations">
          <p className="mb-1.5 flex items-center gap-2 font-hand text-xl font-bold text-brand-dark">
            <Sigma className="h-4 w-4" aria-hidden /> Equations to know
          </p>
          <ul className="space-y-1 text-lg font-extrabold text-ink">
            {card.eq.map((e) => <li key={e}>{e}</li>)}
          </ul>
        </aside>
      )}
    </div>
  );
}
