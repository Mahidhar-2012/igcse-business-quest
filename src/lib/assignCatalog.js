// What a teacher can assign in each subject: [{ k, id, title, group }], loaded only when a teacher sets work.
// Ids match the keys students' saved progress uses (see itemDone in assignWork.js).

/** Lessons, the unit quiz and the practice papers of each unit, for subjects built on the course player. */
function courseCatalog({ units }) {
  return units.flatMap((u) => {
    const group = `Unit ${u.number}: ${u.title}`;
    return [
      ...u.submodules.map((s) => ({ k: 'lesson', id: s.id, title: s.title, group })),
      { k: 'unit', id: u.id, title: `Unit ${u.number} mega quiz`, group },
      ...(u.papers || []).map((p) => ({ k: 'paper', id: p.id, title: p.title, group })),
    ];
  });
}

const LOADERS = {
  physics: () => import('../physics/data/index.js').then(courseCatalog),
  chemistry: () => import('../chemistry/data/index.js').then(courseCatalog),
  economics: () => import('../economics/data/index.js').then(courseCatalog),
  biology: () => import('../biology/data/index.js').then(courseCatalog),
  maths: () => import('../maths/data/index.js').then(courseCatalog),
  addmaths: () => import('../addmaths/data/index.js').then(courseCatalog),
  cs: () => import('../cs/data/index.js').then(courseCatalog),
  business: () => Promise.all([import('../data/syllabusData.js'), import('../data/megaExams.js')]).then(([d, m]) => [
    ...courseCatalog(d),
    ...m.mockPapers.map((e) => ({ k: 'paper', id: e.id, title: e.title, group: 'Mock exams' })),
  ]),
  gp: () => import('../gp/data/index.js').then((m) => [
    ...m.HOWTO.map((h) => ({ k: 'lesson', id: h.id, title: h.title, group: 'How to answer' })),
    ...m.PAPERS.map((p) => ({ k: 'paper', id: p.id, title: p.title, group: 'Mock papers' })),
  ]),
  english: () => import('../english/data/index.js').then((m) => m.sections.flatMap((s) => s.lessons.map((l) => ({ k: 'lesson', id: l.id, title: l.title, group: s.title })))),
};

/** The assignable work for a subject (empty if the subject is unknown). */
export const catalogFor = (subject) => (LOADERS[subject] ? LOADERS[subject]() : Promise.resolve([]));
export const CATALOG_SUBJECTS = Object.keys(LOADERS);
