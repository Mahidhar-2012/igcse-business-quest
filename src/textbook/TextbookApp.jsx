import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookmarkCheck, BookOpen, Check, ChevronRight, Search } from 'lucide-react';
import { loadBook, loadChapter, chapterOf, STATUS_LABEL, KIND_LABEL } from './books.js';
import { SUBJECTS_META } from '../subjects.meta.js';
import { ThemeButton, Logo } from '../hub/parts.jsx';
import { searchBook } from './search.js';
import * as P from './progress.js';
import BookView from './BookView.jsx';

const useStore = () => {
  const [state, setState] = useState(() => P.load(window.localStorage));
  const update = useCallback((fn) => setState((prev) => { const next = fn(prev); if (next !== prev) P.save(window.localStorage, next); return next; }), []);
  return [state, update];
};

const Status = ({ status, kind }) => (
  <>
    <span className={`inline-block rounded-full border-2 px-2.5 py-0.5 text-xs font-extrabold ${status === 'reviewed' ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-amber-300 bg-amber-50 text-amber-900'}`}>{STATUS_LABEL[status]}</span>
    {kind && <span className="inline-block rounded-full border-2 border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-extrabold text-sky-900">{KIND_LABEL[kind]}</span>}
  </>
);

function Shell({ crumbs, children, wide }) {
  return (
    <>
      <header className={`mx-auto flex ${wide ? 'max-w-[1400px]' : 'max-w-5xl'} items-center gap-3 px-4 pt-4`}>
        <a href="#/" aria-label="IGCSE Quest home" className="shrink-0 rounded-xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-sky-300"><Logo size={36} /></a>
        <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
          <ol className="flex flex-wrap items-center gap-x-1 text-sm font-bold text-slate-500">
            {crumbs.map((c, i) => (
              <li key={i} className="flex min-w-0 items-center gap-1">
                {i > 0 && <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden />}
                {c.href ? <a href={c.href} className="rounded px-0.5 text-brand-dark hover:underline focus-visible:outline focus-visible:outline-4 focus-visible:outline-sky-300">{c.label}</a> : <span aria-current="page" className="truncate text-slate-700">{c.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
        <ThemeButton />
      </header>
      <main id="main" tabIndex={-1} className={`mx-auto ${wide ? 'max-w-[1400px] px-3 pb-8' : 'max-w-5xl px-4 pb-24'} pt-4 outline-none`}>{children}</main>
    </>
  );
}

const NotFound = ({ what }) => (
  <Shell crumbs={[{ label: 'Home', href: '#/' }, { label: 'Textbook' }]}>
    <div className="card mx-auto max-w-xl space-y-3 p-6 text-center">
      <h1 className="text-2xl font-extrabold">{what} not found</h1>
      <p className="text-slate-600">That link does not match anything in the textbook.</p>
      <a href="#/" className="btn btn-green">Back to home</a>
    </div>
  </Shell>
);

/* ---------- book home: cover, search, resume, contents ---------- */

function BookHome({ book, store }) {
  const meta = SUBJECTS_META.find((s) => s.id === book.subjectId);
  const [q, setQ] = useState('');
  const results = useMemo(() => searchBook(book, q), [book, q]);
  const last = P.lastChapter(store, book.id);
  const lastMeta = last && chapterOf(book, last);
  const lastPos = lastMeta && P.positionOf(store, book.id, last);
  const lastSection = lastMeta && lastMeta.sections.find((s) => s.id === lastPos);
  const marks = P.bookmarksOf(store, book.id);
  const units = [...new Map(book.chapters.map((c) => [c.unit, c.unitTitle])).entries()].sort((a, b) => a[0] - b[0]);
  const href = (c, s) => `#/book/${book.id}/${c}${s ? `/${s}` : ''}`;
  const handCount = book.chapters.filter((c) => c.kind === 'handwritten').length;
  const genCount = book.chapters.length - handCount;

  return (
    <Shell crumbs={[{ label: 'Home', href: '#/' }, { label: `${book.title} textbook` }]}>
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="overflow-hidden rounded-3xl p-6 text-white" style={{ background: `linear-gradient(135deg, ${meta?.text || '#4f46e5'}, ${meta?.color || '#6366f1'})` }}>
          <p className="text-xs font-extrabold text-white/85">Interactive textbook</p>
          <h1 className="mt-1 text-3xl font-extrabold leading-tight">IGCSE {book.title}</h1>
          <p className="mt-1 text-sm font-semibold text-white/90">{book.syllabus}</p>
          <p className="mt-3 text-sm font-semibold text-white/90">Every unit as a readable chapter, with the diagrams, equations, worked examples and practice from the lessons.</p>
        </div>

        <section aria-label="Coverage" className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 text-sm font-semibold leading-relaxed text-amber-900">
          <b>Coverage so far:</b> {book.chapters.length} chapter{book.chapters.length === 1 ? '' : 's'}: {handCount} hand-written and {genCount} auto-built from the lessons. Every chapter is marked “Draft”: none has been reviewed by a subject expert or checked line by line against the official syllabus. Auto-built chapters collect the lesson content in order and do not yet have the longer connected explanations of a hand-written chapter. The lessons remain the complete course.
        </section>

        {lastMeta && (
          <a href={href(last, lastSection && lastSection.id)} className="card flex items-center gap-3 p-4 transition hover:bg-slate-50 focus-visible:outline focus-visible:outline-4 focus-visible:outline-sky-300">
            <BookOpen className="h-6 w-6 shrink-0 text-brand-dark" aria-hidden />
            <span className="min-w-0 flex-1"><span className="block text-xs font-extrabold text-slate-500">Resume reading</span><span className="block text-lg font-extrabold leading-tight">{lastMeta.title}</span>{lastSection && <span className="block truncate text-sm font-semibold text-slate-500">{lastSection.title}</span>}</span>
            <ChevronRight className="h-5 w-5 text-slate-500" aria-hidden />
          </a>
        )}

        <section aria-label="Search the textbook">
          <label htmlFor="bk-search" className="mb-1 block text-sm font-extrabold">Search chapters, topics and key terms</label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" aria-hidden />
            <input id="bk-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. acceleration" className="h-12 w-full rounded-2xl border-2 border-slate-300 bg-white pl-11 pr-3 font-bold" />
          </div>
          {q.trim() && (
            <div className="mt-2" aria-live="polite">
              <p className="text-sm font-bold text-slate-500">{results.length ? `${results.length} match${results.length === 1 ? '' : 'es'}` : 'No matches. Search looks for the words you type in titles, objectives and key terms.'}</p>
              {results.length > 0 && (
                <ul className="card mt-1 divide-y divide-slate-100">
                  {results.map((r, i) => (
                    <li key={i}>
                      <a href={href(r.chapterId, r.sectionId)} className="block min-h-11 p-3 hover:bg-slate-50 focus-visible:outline focus-visible:outline-4 focus-visible:outline-sky-300">
                        <span className="text-xs font-extrabold text-slate-500">{r.kind === 'term' ? 'Key term' : r.kind} · {r.chapterTitle}</span>
                        <span className="block font-bold leading-snug">{r.text}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>

        <section aria-label="Contents">
          <h2 className="mb-2 text-xl font-extrabold">Contents</h2>
          <div className="space-y-4">
            {units.map(([n, title]) => (
              <div key={n}>
                <h3 className="mb-1 text-sm font-extrabold text-slate-500">Unit {n} · {title}</h3>
                <ul className="space-y-2">
                  {book.chapters.filter((c) => c.unit === n).map((c) => (
                    <li key={c.id}>
                      <a href={href(c.id)} className="card flex items-center gap-3 p-4 transition hover:bg-slate-50 focus-visible:outline focus-visible:outline-4 focus-visible:outline-sky-300">
                        <span className="min-w-0 flex-1">
                          <span className="block text-lg font-extrabold leading-tight">{c.title}</span>
                          <span className="mt-1 flex flex-wrap items-center gap-2 text-xs font-bold text-slate-500">Syllabus {c.syllabusRef} · about {c.minutes} min <Status status={c.status} kind={c.kind} /></span>
                        </span>
                        {P.isRead(store, book.id, c.id) && <span className="flex items-center gap-1 text-xs font-extrabold text-emerald-700"><Check className="h-4 w-4" aria-hidden /> Read</span>}
                        <ChevronRight className="h-5 w-5 shrink-0 text-slate-500" aria-hidden />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {marks.length > 0 && (
          <section aria-label="Bookmarks">
            <h2 className="mb-2 text-xl font-extrabold">Your bookmarks</h2>
            <ul className="card divide-y divide-slate-100">
              {marks.map((m) => {
                const c = chapterOf(book, m.chapterId);
                const s = c && c.sections.find((x) => x.id === m.sectionId);
                const title = s ? s.title : m.sectionId === 'summary' ? 'Summary' : m.sectionId === 'terms' ? 'Key terms' : null;
                if (!c || !title) return null;
                return <li key={`${m.chapterId}/${m.sectionId}`}><a href={href(m.chapterId, m.sectionId)} className="flex min-h-11 items-center gap-2 p-3 font-bold hover:bg-slate-50 focus-visible:outline focus-visible:outline-4 focus-visible:outline-sky-300"><BookmarkCheck className="h-4 w-4 shrink-0 text-brand-dark" aria-hidden /> {title}<span className="text-sm font-semibold text-slate-500">· {c.title}</span></a></li>;
              })}
            </ul>
          </section>
        )}
      </div>
    </Shell>
  );
}

/* ---------- chapter reader ---------- */

function Reader({ book, meta, sectionId, store, update }) {
  const [ch, setCh] = useState(null);
  const [figs, setFigs] = useState({});
  const [err, setErr] = useState(null);
  // open where the student left off, unless the link names a section
  const start = useRef(sectionId || P.positionOf(store, book.id, meta.id) || null);

  useEffect(() => {
    let off = false;
    loadChapter(book, meta).then(({ chapter, figures }) => { if (!off) { setCh(chapter); setFigs(figures); } }, (e) => { if (!off) setErr(e); });
    return () => { off = true; };
  }, [book, meta]);

  const onSection = useCallback((id) => {
    if (id === 'cover' || id === 'end') return;
    try { window.history.replaceState(null, '', `#/book/${book.id}/${meta.id}/${id}`); } catch { /* ignore */ }
    update((s) => P.setPosition(s, book.id, meta.id, id));
  }, [book.id, meta.id, update]);

  const crumbs = [{ label: 'Home', href: '#/' }, { label: `${book.title} textbook`, href: `#/book/${book.id}` }, { label: meta.title }];
  if (err) return <Shell crumbs={crumbs}><div role="alert" className="card mx-auto max-w-xl space-y-3 p-6 text-center"><h1 className="text-2xl font-extrabold">This chapter did not load</h1><p className="text-slate-600">Check your connection and try again.</p><button type="button" className="btn btn-green" onClick={() => window.location.reload()}>Reload</button></div></Shell>;
  if (!ch) return <Shell crumbs={crumbs}><div role="status" aria-live="polite" className="py-20 text-center text-lg font-extrabold text-slate-500"><span className="animate-pulse">Opening the book…</span></div></Shell>;

  const read = P.isRead(store, book.id, meta.id);
  const idx = book.chapters.findIndex((c) => c.id === meta.id);
  return (
    <Shell crumbs={crumbs} wide>
      <BookView ch={ch} figs={figs} bookId={book.id} startSection={start.current}
        onSection={onSection} read={read} onRead={() => update((s) => P.setRead(s, book.id, meta.id, !read))}
        prev={book.chapters[idx - 1]} next={book.chapters[idx + 1]} status={<Status status={ch.status} kind={meta.kind} />} />
    </Shell>
  );
}

export default function TextbookApp({ path }) {
  const [bookId, chapterId, sectionId] = path;
  const [store, update] = useStore();
  const [book, setBook] = useState(undefined); // undefined while loading, null when there is no such book
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let off = false;
    setBook(undefined);
    loadBook(bookId).then((b) => { if (!off) setBook(b); }, () => { if (!off) setFailed(true); });
    return () => { off = true; };
  }, [bookId]);
  if (failed) return <Shell crumbs={[{ label: 'Home', href: '#/' }, { label: 'Textbook' }]}><div role="alert" className="card mx-auto max-w-xl space-y-3 p-6 text-center"><h1 className="text-2xl font-extrabold">The textbook did not load</h1><p className="text-slate-600">Check your connection and try again.</p><button type="button" className="btn btn-green" onClick={() => window.location.reload()}>Reload</button></div></Shell>;
  if (book === undefined) return <Shell crumbs={[{ label: 'Home', href: '#/' }, { label: 'Textbook' }]}><div role="status" aria-live="polite" className="py-20 text-center text-lg font-extrabold text-slate-500"><span className="animate-pulse">Loading textbook…</span></div></Shell>;
  if (!book) return <NotFound what="Textbook" />;
  if (!chapterId) return <BookHome book={book} store={store} />;
  const meta = chapterOf(book, chapterId);
  if (!meta) return <NotFound what="Chapter" />;
  return <Reader key={`${book.id}/${meta.id}`} book={book} meta={meta} sectionId={sectionId || null} store={store} update={update} />;
}
