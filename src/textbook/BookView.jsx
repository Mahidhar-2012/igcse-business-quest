// A chapter shown as a real book: fixed pages, arrows at the sides, and a page that turns over when you move on.
// Wide screens show two pages side by side; phones show one page. Swipe, arrow keys and the side arrows all turn pages.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Check, ChevronLeft, ChevronRight, List, X } from 'lucide-react';
import { Block, Rich } from './blocks.jsx';
import { paginate, pageOfSection } from './pages.js';

const TURN_MS = 850;
const PAD_X = 30;
const PAD_TOP = 46;
const PAD_BOTTOM = 46;

const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Page size from the window and where the book starts on screen: two pages side by side from 1024 px, otherwise one. */
function useLayout(stageRef) {
  const get = () => {
    const vw = window.innerWidth - (window.innerWidth >= 1024 ? 256 : 0); // the left column takes 16rem on laptops
    const vh = window.innerHeight;
    const two = vw >= 900;
    const top = stageRef.current ? stageRef.current.getBoundingClientRect().top + window.scrollY : (two ? 130 : 150);
    const pageW = two ? Math.min(600, Math.floor((vw - 140 - 48) / 2)) : Math.min(640, vw - 20);
    const pageH = Math.max(440, Math.min(900, vh - top - (two ? 20 : 12)));
    return { two, pageW, pageH };
  };
  const [lay, setLay] = useState(get);
  useLayoutEffect(() => {
    const next = get();
    setLay((cur) => (cur.two === next.two && cur.pageW === next.pageW && cur.pageH === next.pageH ? cur : next));
    let t;
    const on = () => { clearTimeout(t); t = setTimeout(() => setLay(get()), 150); };
    window.addEventListener('resize', on);
    return () => { clearTimeout(t); window.removeEventListener('resize', on); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return lay;
}

function Cover({ ch, parts, status, goSection }) {
  return (
    <div className="flex h-full flex-col">
      <p className="text-xs font-extrabold tracking-[0.2em] text-slate-500">Unit {ch.unit} · {ch.unitTitle}</p>
      <h1 className="mt-3 text-[2.1rem] font-extrabold leading-tight">{ch.title}</h1>
      <div className="mt-3 h-1 w-16 rounded-full" style={{ background: 'var(--brand)' }} />
      {ch.subtitle && <p className="mt-3 text-lg font-semibold text-slate-600">{ch.subtitle}</p>}
      <p className="mt-2 flex flex-wrap items-center gap-2 text-sm font-bold text-slate-500">Syllabus {ch.syllabusRef} · about {ch.minutes} minutes {status}</p>
      <h2 className="mt-6 text-xs font-extrabold tracking-[0.2em] text-slate-500">In this chapter</h2>
      <ol className="mt-2 space-y-1">
        {parts.map((p, i) => (
          <li key={p.id}>
            <button type="button" onClick={() => goSection(p.id)} className="flex w-full items-baseline gap-3 rounded-lg px-2 py-1.5 text-left font-bold hover:bg-slate-100 focus-visible:outline focus-visible:outline-4 focus-visible:outline-sky-300">
              <span className="w-6 shrink-0 text-right text-sm font-extrabold text-slate-400">{i + 1}</span>
              <span className="flex-1 leading-snug">{p.title}</span>
              <span className="text-sm font-extrabold text-slate-400">{p.page + 1}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

function End({ ch, read, onRead, prev, next, bookId }) {
  return (
    <div className="flex h-full flex-col gap-4">
      <h2 className="text-3xl font-extrabold">End of chapter</h2>
      <button type="button" aria-pressed={read} onClick={onRead} className={`self-start ${read ? 'btn btn-ghost' : 'btn btn-green'}`}>
        <Check className="h-5 w-5" aria-hidden /> {read ? 'Marked as read' : 'Mark chapter as read'}
      </button>
      {ch.lessonLinks.map((l) => <a key={l.href} href={l.href} className="card block p-4 font-extrabold text-brand-dark hover:bg-slate-50">{l.label} <ChevronRight className="inline h-4 w-4" aria-hidden /></a>)}
      <div className="flex flex-col gap-2">
        {next && <a className="btn btn-green" href={`#/book/${bookId}/${next.id}`}>Next chapter: {next.title} <ChevronRight className="h-5 w-5" aria-hidden /></a>}
        {prev && <a className="btn btn-ghost" href={`#/book/${bookId}/${prev.id}`}><ChevronLeft className="h-5 w-5" aria-hidden /> {prev.title}</a>}
        <a className="btn btn-ghost" href={`#/book/${bookId}`}><BookOpen className="h-5 w-5" aria-hidden /> All chapters</a>
      </div>
      <details className="mt-auto text-sm">
        <summary className="cursor-pointer py-2 font-extrabold">About this chapter</summary>
        <p className="mb-2 font-semibold leading-relaxed text-slate-600">{ch.review.state}</p>
        <ul className="list-disc space-y-1 pl-5 font-semibold leading-relaxed text-slate-600">{ch.notCovered.map((t) => <li key={t}>{t}</li>)}</ul>
        <p className="mt-2 font-semibold text-slate-500">{ch.provenance}</p>
      </details>
    </div>
  );
}

/** The inside of one page. */
function PageBody({ page, ctx }) {
  if (!page) return null;
  return (
    <div className="space-y-4">
      {page.items.map((it, i) => {
        if (it.kind === 'cover') return <Cover key={i} ch={ctx.ch} parts={ctx.parts} status={ctx.status} goSection={ctx.goSection} />;
        if (it.kind === 'end') return <End key={i} {...ctx.end} />;
        if (it.kind === 'heading') return <h2 key={i} className="border-b-2 border-slate-200 pb-2 text-[1.75rem] font-extrabold leading-tight">{it.title}</h2>;
        if (it.kind === 'terms') return <dl key={i} className="space-y-3">{it.terms.map((g) => <div key={g.term}><dt className="font-extrabold">{g.term}</dt><dd className="text-sm font-semibold leading-relaxed text-slate-600">{g.def}</dd></div>)}</dl>;
        return <Block key={i} block={it.block} chapter={ctx.ch} figures={ctx.figs} />;
      })}
    </div>
  );
}

/** One sheet side: paper, running head, body, page number. `side` is 'left' or 'right' (for the spine shadow). */
function Sheet({ page, index, side, ctx, blank }) {
  const running = page && page.section !== 'cover' && page.section !== 'end' ? ctx.titleOf(page.section) : '';
  return (
    <div className={`book-paper book-${side}`}>
      {!blank && page && (
        <>
          <div className="book-head" aria-hidden>
            <span className="truncate">{side === 'left' ? ctx.ch.title : running}</span>
          </div>
          <div className="book-body" style={{ bottom: PAD_BOTTOM - 8, padding: `${PAD_TOP}px ${PAD_X}px 12px` }}>
            <PageBody page={page} ctx={ctx} />
          </div>
          <div className={`book-num ${side === 'left' ? 'text-left' : 'text-right'}`} aria-hidden>{index + 1}</div>
        </>
      )}
    </div>
  );
}

export default function BookView({ ch, figs, bookId, startSection, onSection, read, onRead, prev, next, status }) {
  const stageRef = useRef(null);
  const { two, pageW, pageH } = useLayout(stageRef);
  const pages = useMemo(() => paginate(ch, { width: pageW - PAD_X * 2, height: pageH - PAD_TOP - PAD_BOTTOM - 8 }), [ch, pageW, pageH]);
  const step = two ? 2 : 1;
  const norm = useCallback((i) => Math.max(0, Math.min(pages.length - 1, two ? i - (i % 2) : i)), [pages.length, two]);
  const [at, setAt] = useState(() => norm(startSection ? pageOfSection(pages, startSection) : 0));
  const [turn, setTurn] = useState(null); // { dir: 1 | -1, to }
  const [menu, setMenu] = useState(false);
  const leaf = useRef(null);
  const shade = useRef(null);
  const live = useRef(null);
  const sectionRef = useRef(pages[at]?.section);

  // a new layout (window resized) keeps the reader on the same section
  const keep = useRef(sectionRef.current);
  useLayoutEffect(() => {
    setAt(norm(pageOfSection(pages, keep.current || 'cover')));
  }, [pages]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const s = pages[at]?.section;
    keep.current = s;
    if (s && s !== sectionRef.current) { sectionRef.current = s; onSection(s); }
  }, [at, pages, onSection]);

  const parts = useMemo(() => {
    const out = ch.sections.map((s) => ({ id: s.id, title: s.title }));
    out.push({ id: 'summary', title: 'Summary' });
    if (ch.glossary.length) out.push({ id: 'terms', title: 'Key terms' });
    return out.map((p) => ({ ...p, page: pageOfSection(pages, p.id) }));
  }, [ch, pages]);
  const titleOf = useCallback((id) => (parts.find((p) => p.id === id) || {}).title || '', [parts]);

  const go = useCallback((target) => {
    const to = norm(target);
    if (turn || to === at) return;
    if (reduced()) { setAt(to); return; }
    setTurn({ dir: to > at ? 1 : -1, to });
  }, [at, norm, turn]);

  // run the page-turn animation, then settle on the new page
  useLayoutEffect(() => {
    if (!turn || !leaf.current) return undefined;
    const forward = turn.dir === 1;
    const frames = forward
      ? [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-180deg)' }]
      : [{ transform: two ? 'rotateY(0deg)' : 'rotateY(-180deg)' }, { transform: two ? 'rotateY(180deg)' : 'rotateY(0deg)' }];
    const anim = leaf.current.animate(frames, { duration: TURN_MS, easing: 'cubic-bezier(.4,.1,.25,1)' });
    shade.current?.animate([{ opacity: 0 }, { opacity: 0.35, offset: 0.5 }, { opacity: 0 }], { duration: TURN_MS });
    let done = false;
    const finish = () => { if (done) return; done = true; setAt(turn.to); setTurn(null); };
    anim.onfinish = finish;
    const safety = setTimeout(finish, TURN_MS * 6); // only if the animation never reports back
    return () => { clearTimeout(safety); anim.cancel(); };
  }, [turn, two]);

  // keys and swipes
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(at + step); }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(at - step); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [at, step, go]);
  const touch = useRef(null);
  const onTouchStart = (e) => { const t = e.touches[0]; touch.current = { x: t.clientX, y: t.clientY }; };
  const onTouchEnd = (e) => {
    const s = touch.current;
    touch.current = null;
    if (!s || e.target.closest?.('input, textarea')) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - s.x;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(t.clientY - s.y) * 1.5) go(at + (dx < 0 ? step : -step));
  };

  const goSection = useCallback((id) => { setMenu(false); go(pageOfSection(pages, id)); }, [go, pages]);
  const ctx = { ch, figs, parts, status, goSection, titleOf, end: { ch, read, onRead, prev, next, bookId } };

  // what lies under the turning leaf, and what is printed on its two sides
  const P = (i) => pages[i];
  let left; let right; let leafFront; let leafBack; let leafSide = 'right';
  const from = at;
  if (!turn) {
    left = from; right = two ? from + 1 : null;
  } else if (two && turn.dir === 1) {
    left = from; right = turn.to + 1; leafFront = from + 1; leafBack = turn.to; leafSide = 'right';
  } else if (two) {
    left = turn.to; right = from + 1; leafFront = from; leafBack = turn.to + 1; leafSide = 'left';
  } else if (turn.dir === 1) {
    left = turn.to; leafFront = from; leafBack = null;
  } else {
    left = from; leafFront = turn.to; leafBack = null;
  }

  const atEnd = at + step > pages.length - 1;
  const shown = two ? `Pages ${at + 1}${P(at + 1) ? `–${at + 2}` : ''} of ${pages.length}` : `${at + 1} / ${pages.length}`;
  const pct = Math.round(((Math.min(pages.length, at + step)) / pages.length) * 100);

  useEffect(() => { if (live.current) live.current.textContent = shown; }, [shown]);

  const Arrow = ({ dir }) => {
    const off = dir === -1 ? at === 0 : atEnd;
    return (
      <button type="button" disabled={off || !!turn} onClick={() => go(at + dir * step)} aria-label={dir === -1 ? 'Previous page' : 'Next page'}
        className={`book-arrow ${two ? '' : 'book-arrow-float'} ${dir === -1 ? 'book-arrow-left' : 'book-arrow-right'}`}>
        {dir === -1 ? <ChevronLeft className="h-8 w-8" aria-hidden /> : <ChevronRight className="h-8 w-8" aria-hidden />}
      </button>
    );
  };

  return (
    <div className="book-wrap">
      <div className="fixed inset-x-0 top-0 z-30 h-1.5" role="progressbar" aria-label="Reading progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}><div className="h-full transition-[width] duration-500" style={{ width: `${pct}%`, background: 'var(--brand)' }} /></div>
      <div className="mb-3 flex items-center justify-center gap-3">
        {!two && <Arrow dir={-1} />}
        <div className="relative">
          <button type="button" aria-expanded={menu} onClick={() => setMenu(!menu)} className="btn btn-ghost !px-4 !py-2 text-sm"><List className="h-4 w-4" aria-hidden /> Contents</button>
          {menu && (
            <nav aria-label="Chapter contents" className="card absolute left-0 top-full z-40 mt-2 max-h-[60vh] w-72 overflow-y-auto p-2 text-left shadow-xl">
              <div className="flex items-center justify-between px-2 pb-1"><span className="text-xs font-extrabold text-slate-500">Go to</span><button type="button" aria-label="Close contents" onClick={() => setMenu(false)} className="rounded p-1 hover:bg-slate-100"><X className="h-4 w-4" aria-hidden /></button></div>
              <button type="button" onClick={() => { setMenu(false); go(0); }} className="flex w-full justify-between rounded-lg px-2 py-2 text-left text-sm font-bold hover:bg-slate-100"><span>Title page</span><span className="text-slate-400">1</span></button>
              {parts.map((p) => (
                <button key={p.id} type="button" onClick={() => goSection(p.id)} className={`flex w-full justify-between gap-2 rounded-lg px-2 py-2 text-left text-sm font-bold hover:bg-slate-100 ${pages[at]?.section === p.id ? 'text-brand-dark' : ''}`}><span>{p.title}</span><span className="text-slate-400">{p.page + 1}</span></button>
              ))}
            </nav>
          )}
        </div>
        <span className="text-sm font-extrabold text-slate-500" aria-hidden>{shown}</span>
        <span ref={live} className="sr-only" aria-live="polite" />
        {!two && <Arrow dir={1} />}
      </div>

      <div ref={stageRef} className="book-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {two && <Arrow dir={-1} />}
        <div className="book" style={{ width: two ? pageW * 2 : pageW, height: pageH }}>
          {two ? (
            <>
              <div className="book-slot" style={{ left: 0, width: pageW }}>{P(left) ? <Sheet page={P(left)} index={left} side="left" ctx={ctx} /> : <div className="book-paper book-left book-empty" />}</div>
              <div className="book-slot" style={{ left: pageW, width: pageW }}>{P(right) ? <Sheet page={P(right)} index={right} side="right" ctx={ctx} /> : <div className="book-paper book-right book-empty" />}</div>
              <div className="book-spine" style={{ left: pageW - 14 }} aria-hidden />
            </>
          ) : (
            <div className="book-slot" style={{ left: 0, width: pageW }}><Sheet page={P(left)} index={left} side="right" ctx={ctx} /></div>
          )}

          {turn && (
            <div ref={leaf} className="book-leaf" aria-hidden
              style={{ width: pageW, left: two && leafSide === 'right' ? pageW : 0, transformOrigin: leafSide === 'right' ? 'left center' : 'right center' }}>
              <div className="book-face">{P(leafFront) ? <Sheet page={P(leafFront)} index={leafFront} side={leafSide} ctx={ctx} /> : <div className={`book-paper book-${leafSide}`} />}
                <div ref={shade} className="book-shade" style={{ background: `linear-gradient(${leafSide === 'right' ? 'to left' : 'to right'}, rgba(0,0,0,.25), transparent 60%)` }} />
              </div>
              <div className="book-face book-back">{leafBack != null && P(leafBack) ? <Sheet page={P(leafBack)} index={leafBack} side={leafSide === 'right' ? 'left' : 'right'} ctx={ctx} /> : <div className="book-paper book-left" />}</div>
            </div>
          )}
        </div>
        {two && <Arrow dir={1} />}
      </div>

    </div>
  );
}
