// Pure helpers for assignments (Phase 4). An assignment lists items of work from one subject:
//   { k: 'lesson' | 'unit' | 'paper', id, title }
// Whether an item is done is read from the student's saved progress for that subject, the same copy they share
// with the classroom teacher, so students never "hand in" anything and teachers see completion live.

/** True once the student has done this item: a lesson completed, a unit quiz finished, a paper attempted. */
export function itemDone(item, p) {
  if (!p || !item) return false;
  const listed = Array.isArray(p.done) && p.done.includes(item.id); // GP and English keep a list of finished ids
  if (item.k === 'lesson') return !!p.subs?.[item.id]?.done || listed;
  if (item.k === 'unit') return (p.bosses?.[item.id] || 0) > 0;
  return (p.exams?.[item.id] || 0) > 0 || listed;
}

/** One student's progress on one assignment. `today` is YYYY-MM-DD; work is overdue the day after it is due. */
export function workStatus(a, progress, today) {
  const done = a.items.filter((i) => itemDone(i, progress)).length;
  const total = a.items.length;
  const complete = total > 0 && done === total;
  return { done, total, complete, started: done > 0, overdue: !complete && !!today && today > a.due };
}

/** Whole-class view of one assignment: counts plus the students who have not finished it. */
export function classWork(a, students, today) {
  const rows = students.map((s) => ({ student: s, ...workStatus(a, s.progress, today) }));
  return {
    rows,
    total: rows.length,
    complete: rows.filter((r) => r.complete).length,
    inProgress: rows.filter((r) => r.started && !r.complete).length,
    notStarted: rows.filter((r) => !r.started).length,
    overdue: rows.filter((r) => r.overdue).length,
    missing: rows.filter((r) => !r.complete),
  };
}

const DAY = 86400000;
const toMs = (d) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));

/** "Due today", "Due tomorrow", "Due in 3 days", "Due yesterday", "Due 4 days ago". */
export function dueLabel(due, today) {
  const n = Math.round((toMs(due) - toMs(today)) / DAY);
  if (n === 0) return 'Due today';
  if (n === 1) return 'Due tomorrow';
  if (n > 1) return `Due in ${n} days`;
  if (n === -1) return 'Due yesterday';
  return `Due ${-n} days ago`;
}

/** Newest deadline last; work still open (due today or later) before past work. */
export function sortWork(list, today) {
  const open = list.filter((a) => a.due >= today).sort((x, y) => x.due.localeCompare(y.due));
  const past = list.filter((a) => a.due < today).sort((x, y) => y.due.localeCompare(x.due));
  return [...open, ...past];
}

/** What a teacher may set: title 2–80 characters, note up to 500, a real date, 1 to 30 items. */
export function workProblem({ title, note, due, items }) {
  if (!title || title.trim().length < 2) return 'Give the assignment a title (at least 2 characters).';
  if (title.trim().length > 80) return 'Keep the title under 80 characters.';
  if ((note || '').length > 500) return 'Keep the note under 500 characters.';
  if (!/^20[2-9]\d-[01]\d-[0-3]\d$/.test(due || '') || Number.isNaN(toMs(due))) return 'Pick a due date.';
  if (!items?.length) return 'Choose at least one lesson, quiz or paper.';
  if (items.length > 30) return 'Choose at most 30 items.';
  return '';
}
