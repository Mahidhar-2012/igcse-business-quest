// Cambridge-style structured questions: a stem (the context), then parts (a), (b)(i)... each with its marks and a
// mark scheme. The same scheme drives self-marking now and AI photo marking later, so it is written the way an
// examiner's scheme is: one line per mark, what to accept, what to reject, and when an earlier error carries forward.
//
// Mark codes (as in Cambridge science schemes):
//   B1  an independent mark for a stated point
//   C1  a method mark (formula, substitution, intermediate step); implied by a correct final answer
//   A1  the answer mark (value with the correct unit unless the question gives the unit)
//   M1  a method mark that must be seen (used in Maths)

/** One mark-scheme line. */
export const mark = (code, text, extra = {}) => ({ code, text, ...extra });
export const B1 = (text, extra) => mark('B1', text, extra);
export const C1 = (text, extra) => mark('C1', text, extra);
export const A1 = (text, extra) => mark('A1', text, extra);
export const M1 = (text, extra) => mark('M1', text, extra);

/**
 * One part of a question.
 * @param label   '(a)', '(b)(i)' ...
 * @param q       the question text, starting with its command word
 * @param marks   marks available
 * @param scheme  mark-scheme lines; more lines than marks means "any `marks` of these"
 * @param extra   { unit, ecf: 'which earlier part an error may carry forward from', note, answerLines }
 */
export const part = (label, q, marks, scheme, extra = {}) => ({ label, q, marks, scheme, ...extra });

/** A whole structured question, linked to the lesson it tests. */
export const sq = (id, lesson, title, stem, parts, extra = {}) => ({ id, lesson, title, stem, parts, kind: 'structured', ...extra });

export const COMMAND_WORDS = ['Calculate', 'Determine', 'State', 'Define', 'Describe', 'Explain', 'Suggest', 'Show', 'Sketch', 'Draw', 'Label', 'Name', 'Identify', 'Compare', 'Predict', 'Deduce', 'Complete', 'Estimate', 'Discuss', 'Evaluate'];
export const commandOf = (q) => COMMAND_WORDS.find((w) => q.trim().startsWith(w)) || null;
export const totalMarks = (question) => question.parts.reduce((n, p) => n + p.marks, 0);

/** Problems with a question as written (empty if it is well formed). Run over every question by the tests. */
export function questionProblems(question) {
  const out = [];
  const where = (p) => `${question.id} ${p.label}`;
  if (!question.id || !question.lesson || !question.title || !question.stem) out.push(`${question.id}: id, lesson, title and stem are required`);
  if (!question.parts?.length) out.push(`${question.id}: no parts`);
  const labels = new Set();
  for (const p of question.parts || []) {
    if (labels.has(p.label)) out.push(`${where(p)}: duplicate label`);
    labels.add(p.label);
    if (!commandOf(p.q)) out.push(`${where(p)}: should start with a command word`);
    if (!(p.marks >= 1 && p.marks <= 8)) out.push(`${where(p)}: marks must be 1 to 8`);
    if (!p.scheme?.length) out.push(`${where(p)}: no mark scheme`);
    else if (p.scheme.length < p.marks) out.push(`${where(p)}: ${p.marks} marks but only ${p.scheme.length} scheme lines`);
    for (const m of p.scheme || []) {
      if (!['B1', 'C1', 'A1', 'M1'].includes(m.code)) out.push(`${where(p)}: unknown mark code ${m.code}`);
      if (!m.text) out.push(`${where(p)}: empty scheme line`);
    }
    // A calculation must say what the answer is, so an A1 line is required.
    if (/^Calculate/.test(p.q) && !p.scheme?.some((m) => m.code === 'A1')) out.push(`${where(p)}: calculation without an A1 answer line`);
  }
  const t = totalMarks(question);
  if (t < 4 || t > 14) out.push(`${question.id}: total ${t} marks; keep structured questions between 4 and 14`);
  return out;
}

/** Suggested time in minutes, at the Cambridge pace of roughly 1.2 minutes per mark. */
export const suggestedMinutes = (question) => Math.max(2, Math.round(totalMarks(question) * 1.2));

/**
 * Marks for one part from the scheme lines the student (or the AI) ticked, by index.
 * Cambridge rule for calculations: a correct final answer (A1) earns the C1 method marks too, even with no working.
 * M1 marks are never implied. The result never exceeds the part's marks.
 */
export function partScore(p, ticked) {
  if (p.levels) return levelScore(p, ticked);
  const on = (i) => ticked?.has ? ticked.has(i) : !!ticked?.[i];
  let n = 0;
  const answerRight = p.scheme.some((m, i) => m.code === 'A1' && on(i));
  p.scheme.forEach((m, i) => {
    if (on(i) || (answerRight && m.code === 'C1')) n += 1;
  });
  return Math.min(p.marks, n);
}

/**
 * A part marked by bands (extended writing): `levels` = [{ name, max, bands: [{ from, to, desc }] }].
 * `marks` is { [name]: n }; each is clamped to its own maximum, so no reply can earn more than the part allows.
 */
export function levelScore(p, marks) {
  const total = (p.levels || []).reduce((n, l) => {
    const v = Number(marks?.[l.name]);
    return n + (Number.isFinite(v) ? Math.max(0, Math.min(l.max, Math.round(v))) : 0);
  }, 0);
  return Math.min(p.marks, total);
}

/** Problems with a band-marked part (used for English papers). */
export function levelProblems(id, p) {
  const out = [];
  const sum = (p.levels || []).reduce((n, l) => n + l.max, 0);
  if (sum !== p.marks) out.push(`${id} ${p.label}: level maxima add to ${sum}, not ${p.marks}`);
  for (const l of p.levels || []) {
    let next = 0;
    for (const b of l.bands) {
      if (b.from !== next || b.to < b.from || !b.desc) out.push(`${id} ${p.label} ${l.name}: bands must run 0..max without gaps`);
      next = b.to + 1;
    }
    if (next - 1 !== l.max) out.push(`${id} ${p.label} ${l.name}: top band must end at ${l.max}`);
  }
  return out;
}

/** Score for a whole question: { got, total, pct, parts: [n, ...] }. `ticks` maps part label -> Set of line indexes. */
export function questionScore(question, ticks) {
  const parts = question.parts.map((p) => partScore(p, ticks?.[p.label]));
  const got = parts.reduce((a, b) => a + b, 0);
  const total = totalMarks(question);
  return { got, total, pct: Math.round((got / total) * 100), parts };
}
