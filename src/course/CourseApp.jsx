import { useEffect, useMemo, useState, useCallback } from 'react';
import Header from '../components/Header.jsx';
import UnitDashboard from '../components/UnitDashboard.jsx';
import LessonPlayer from '../components/LessonPlayer.jsx';
import MistakeBankModal from '../components/MistakeBankModal.jsx';
import NotesBuilder from '../notes/NotesBuilder.jsx';
import DemoGallery from '../components/DemoGallery.jsx';
import ReviewBanner from '../components/ReviewBanner.jsx';
import PracticePanel from '../components/PracticePanel.jsx';
import { pickPractice, practisedLessons, weakSubs } from '../lib/practice.js';
import StructuredPlayer from '../exam/StructuredPlayer.jsx';
import { useProgress } from '../lib/store.js';
import { dueIds, SESSION_SIZE } from '../lib/srs.js';
import { checkTotal } from '../lib/overview.js';

const MEGA_PER_LESSON = 5;
const PRACTICE_SIZE = 4; // random practice questions at the end of each lesson
const pickRandom = (arr, n) => [...arr].sort(() => Math.random() - 0.5).slice(0, n);


/** Lesson = [knowledge byte -> its test] x N, then a recap card. */
const buildLessonItems = (sub, qItem) => {
  const items = [];
  sub.cards.forEach((card, ci) => {
    items.push({ kind: 'card', card, no: ci + 1, of: sub.cards.length });
    card.tests.forEach((_, ti) => items.push(qItem(`${sub.id}:c${ci}.${ti}`)));
  });
  // A short random practice round from the lesson's pool (definitions, exam-style and mixed-type questions).
  const pool = (sub.challenges || []).map((_, i) => i);
  pickRandom(pool, PRACTICE_SIZE).forEach((i) => items.push(qItem(`${sub.id}:${i}`)));
  items.push({ kind: 'card', recap: true, card: { title: `Recap: ${sub.title}`, points: sub.microConcept } });
  return items;
};

/**
 * Generic course screen used by every subject that follows the byte-card format.
 * config = { id, appTitle, heading, gradient, storageKey, units, questionIndex, subQuestionIds, CardView }
 */
export default function CourseApp({ onHome, config, deep }) {
  const { id, appTitle, heading, gradient, storageKey, units, questionIndex, subQuestionIds, CardView, demos } = config;
  const course = useMemo(() => ({ units, questionIndex, key: storageKey, oldKey: null }), [units, questionIndex, storageKey]);
  const qItem = useCallback((qid) => ({ kind: 'q', qid, challenge: questionIndex[qid].challenge }), [questionIndex]);
  useMemo(() => checkTotal(id, units.reduce((n, u) => n + u.submodules.length, 0)), [id, units]);
  const progress = useProgress(course);
  const { state, unitStats, isSubUnlocked, addXp, addMistake, clearMistake, record, completeSub, completeBoss, recordExam, toggle, reset } = progress;

  const due = dueIds(state.srs);
  const [activeUnitId, setActiveUnitId] = useState(() => (units.find((u) => !unitStats[u.id].allDone) || units[0]).id);
  const [view, setView] = useState(() => {
    // Assigned work opens straight into the item (#/physics/go:lesson:<id>), even if it is not unlocked yet.
    if (deep?.startsWith('go:')) {
      const [, k, gid, cid, aid] = deep.split(':');
      const work = cid && aid ? { classroomId: cid, assignmentId: aid } : null;
      for (const u of units) {
        const sub = k === 'lesson' && u.submodules.find((x) => x.id === gid);
        if (sub) return { name: 'lesson', unit: u, sub, items: buildLessonItems(sub, qItem) };
        if (k === 'unit' && u.id === gid) {
          const ids = u.submodules.flatMap((x) => pickRandom(subQuestionIds(x), MEGA_PER_LESSON));
          return { name: 'boss', unit: u, ids: pickRandom(ids, ids.length) };
        }
        const paper = k === 'paper' && (u.papers || []).find((x) => x.id === gid);
        if (paper) return { name: 'paper', unit: u, paper, work, ids: paper.round ? pickRandom(paper.ids, paper.round) : paper.ids };
      }
    }
    if (deep === 'notes') return { name: 'notes' };
    if (deep === 'demos') return { name: 'demos' };
    if (demos?.some((d) => d.id === deep)) return { name: 'demo', demoId: deep };
    if (deep === 'review' && due.length) return { name: 'review', ids: due.slice(0, SESSION_SIZE) };
    return { name: 'dashboard' };
  });
  const [mistakesOpen, setMistakesOpen] = useState(deep === 'mistakes');
  useEffect(() => {
    if (deep?.startsWith('go:')) window.history.replaceState(null, '', `#/${id}`);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const baseActions = useMemo(
    () => ({ addXp, addMistake, clearMistake, record, completeSub, completeBoss }),
    [addXp, addMistake, clearMistake, record, completeSub, completeBoss],
  );

  const exit = useCallback(() => setView({ name: 'dashboard' }), []);

  const startSub = useCallback((unit, sub) => {
    setActiveUnitId(unit.id);
    setView({ name: 'lesson', unit, sub, items: buildLessonItems(sub, qItem) });
  }, [qItem]);

  const startBoss = useCallback((unit) => {
    const ids = unit.submodules.flatMap((sub) => pickRandom(subQuestionIds(sub), MEGA_PER_LESSON));
    setView({ name: 'boss', unit, ids: pickRandom(ids, ids.length) });
  }, [subQuestionIds]);

  const startPaper = useCallback(
    (unit, paper) => setView({ name: 'paper', unit, paper, ids: paper.round ? pickRandom(paper.ids, paper.round) : paper.ids }),
    [],
  );

  const startDrill = useCallback((ids) => {
    setMistakesOpen(false);
    setView({ name: 'drill', ids: [...ids] });
  }, []);

  // Practice on demand: questions only, least-known first, topics mixed.
  const practise = useCallback((ids, title) => {
    if (ids.length) setView({ name: 'practice', ids, title, n: Date.now() });
  }, []);
  const practiseSub = useCallback((sub) => practise(pickPractice([sub], subQuestionIds, state.srs), `Practice: ${sub.title}`), [practise, state.srs, subQuestionIds]);
  const practiseMixed = useCallback(() => practise(pickPractice(practisedLessons(units, state, isSubUnlocked), subQuestionIds, state.srs), 'Mixed practice'), [practise, state, isSubUnlocked, units, subQuestionIds]);
  const practiseWeak = useCallback(() => practise(pickPractice(weakSubs(units, state), subQuestionIds, state.srs), 'Fix weak spots'), [practise, state, units, subQuestionIds]);
  const againMissed = useCallback((ids) => practise(ids, 'Questions you missed'), [practise]);
  const weakList = weakSubs(units, state);
  const doneCount = units.reduce((n, u) => n + u.submodules.filter((s) => state.subs?.[s.id]?.done).length, 0);

  let body;
  if (view.name === 'lesson') {
    const { unit, sub } = view;
    const nextSub = unit.submodules[unit.submodules.indexOf(sub) + 1];
    body = (
      <LessonPlayer
        key={sub.id}
        mode="lesson"
        title={sub.title}
        badge={`Unit ${unit.number}`}
        items={view.items}
        actions={{ ...baseActions, subId: sub.id }}
        onExit={exit}
        onPractise={againMissed}
        onNextSub={nextSub ? () => startSub(unit, nextSub) : null}
        CardView={CardView}
      />
    );
  } else if (view.name === 'boss') {
    body = (
      <LessonPlayer
        key={`boss-${view.unit.id}-${view.ids.join()}`}
        mode="boss"
        title={`Unit ${view.unit.number} Mega Quiz`}
        badge="Mega Quiz"
        items={view.ids.map(qItem)}
        actions={{ ...baseActions, unitId: view.unit.id }}
        onExit={exit}
        onPractise={againMissed}
        CardView={CardView}
      />
    );
  } else if (view.name === 'paper' && view.paper.kind === 'structured') {
    body = <StructuredPlayer key={view.paper.id} set={view.paper} best={state.exams} onRecord={recordExam} onExit={exit} work={view.work || null} unitLabel={`Unit ${view.unit.number} · Structured`} />;
  } else if (view.name === 'paper') {
    const { paper } = view;
    body = (
      <LessonPlayer
        key={`${paper.id}-${view.ids.join()}`}
        mode="paper"
        title={paper.title}
        badge="Past paper"
        items={view.ids.map(qItem)}
        actions={{
          ...baseActions,
          onComplete: (firstTry, total) => recordExam(paper.id, Math.round((firstTry / total) * 100)),
        }}
        onExit={exit}
        onPractise={againMissed}
        CardView={CardView}
      />
    );
  } else if (view.name === 'notes') {
    body = <NotesBuilder title={heading.replace(/^IGCSE /, '').replace(/\s*\d{4}$/, '')} code={heading.match(/\d{4}/)?.[0] ?? null} units={units} onBack={exit} />;
  } else if (view.name === 'demos') {
    body = <DemoGallery demos={demos} onOpen={(demoId) => setView({ name: 'demo', demoId })} onBack={exit} />;
  } else if (view.name === 'demo') {
    const demo = demos?.find((d) => d.id === view.demoId);
    body = demo ? <demo.Component onBack={() => setView({ name: 'demos' })} /> : null;
  } else if (view.name === 'practice') {
    body = (
      <LessonPlayer
        key={`practice-${view.n}`}
        mode="practice"
        title={view.title}
        badge="Practice"
        items={view.ids.map(qItem)}
        actions={baseActions}
        onExit={exit}
        onPractise={againMissed}
        CardView={CardView}
      />
    );
  } else if (view.name === 'review') {
    body = (
      <LessonPlayer
        key={`review-${view.ids.join()}`}
        mode="drill"
        title="Daily review"
        badge="Spaced review"
        doneTitle="Review done!"
        items={view.ids.map(qItem)}
        actions={baseActions}
        onExit={exit}
        onPractise={againMissed}
        CardView={CardView}
      />
    );
  } else if (view.name === 'drill') {
    body = (
      <LessonPlayer
        key={`drill-${view.ids.join()}`}
        mode="drill"
        title="Mistake Bank drill"
        badge="Review"
        items={view.ids.map(qItem)}
        actions={baseActions}
        onExit={exit}
        onPractise={againMissed}
        CardView={CardView}
      />
    );
  } else {
    body = (
      <>
        <Header
          title={appTitle}
          courseUnits={units}
          state={state}
          unitStats={unitStats}
          activeUnitId={activeUnitId}
          onSelectUnit={setActiveUnitId}
          onOpenMistakes={() => setMistakesOpen(true)}
          onOpenNotes={() => setView({ name: 'notes' })}
          onOpenDemos={demos?.length ? () => setView({ name: 'demos' }) : undefined}
          onHome={onHome}
          onToggle={toggle}
          onReset={reset}
          showUnits
        />
        <ReviewBanner count={due.length} onStart={() => setView({ name: 'review', ids: due.slice(0, SESSION_SIZE) })} />
        <PracticePanel doneCount={doneCount} weakTitles={weakList.map((s) => s.title)} onMixed={practiseMixed} onWeak={practiseWeak} />
        <UnitDashboard
          units={units}
          heading={heading}
          gradient={gradient}
          state={state}
          unitStats={unitStats}
          isSubUnlocked={isSubUnlocked}
          activeUnitId={activeUnitId}
          onSelectUnit={setActiveUnitId}
          onStartSub={startSub}
          onStartBoss={startBoss}
          onPractiseSub={practiseSub}
          onStartPaper={startPaper}
        />
      </>
    );
  }

  return (
    <>
      {body}
      {mistakesOpen && (
        <MistakeBankModal mistakes={state.mistakes} onClose={() => setMistakesOpen(false)} onStartDrill={startDrill} course={course} />
      )}
    </>
  );
}
