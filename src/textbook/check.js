// Answer checking for textbook practice. Pure functions so they can be tested without a browser.

/** Reads the first number out of what the student typed ("8", "8.0 m/s", "8,5"). Returns null if there is none. */
export function parseNumber(text) {
  const m = String(text ?? '').trim().replace(',', '.').match(/^[-+]?(\d+\.?\d*|\.\d+)/);
  return m ? Number(m[0]) : null;
}

const close = (a, b, tol) => Math.abs(a - b) <= tol;

/**
 * Grades a numeric practice item.
 * -> { state: 'empty' | 'correct' | 'hint' | 'wrong', feedback? }
 * 'hint' means the answer matches a known common mistake and carries its specific feedback.
 */
export function gradeNumeric(item, text) {
  const n = parseNumber(text);
  if (n === null) return { state: 'empty', feedback: 'Type a number first. You can add the unit if you like.' };
  if (close(n, item.answer, item.tol)) return { state: 'correct' };
  const known = (item.wrong || []).find((w) => close(n, w.value, Math.max(item.tol, Math.abs(w.value) * 0.01)));
  if (known) return { state: 'hint', feedback: known.feedback };
  return { state: 'wrong', feedback: 'Not quite. Check which formula applies, then check the units and the arithmetic. You can also open the worked solution.' };
}

/** The share of options in a set of MCQs where the correct option is strictly the longest (a giveaway to avoid). */
export function longestAnswerShare(mcqs) {
  if (!mcqs.length) return 0;
  const tells = mcqs.filter((q) => {
    const len = q.options.map((o) => o.text.length);
    const right = q.options.find((o) => o.correct).text.length;
    return right === Math.max(...len) && len.filter((l) => l === right).length === 1;
  });
  return tells.length / mcqs.length;
}

/* ---------- typed answers ---------- */

const NUM_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const norm = (s) => {
  let t = String(s ?? '').toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9.%+\-' ]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/[.]+$/, '');
  t = t.replace(/^(the|a|an) /, '');
  const i = NUM_WORDS.indexOf(t);
  return i >= 0 ? String(i) : t;
};

/** Edit distance, stopping early once it passes `max`. */
const near = (a, b, max) => {
  if (Math.abs(a.length - b.length) > max) return false;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (Math.min(...cur) > max) return false;
    prev = cur;
  }
  return prev[b.length] <= max;
};

/** Is one typed gap right? Case, extra spaces, "the", number words and one small typo in a long word are forgiven. */
export function gapRight(answer, typed) {
  const want = norm(answer);
  const got = norm(typed);
  if (!got) return false;
  if (got === want) return true;
  return want.length >= 6 && !/\d/.test(want) && near(got, want, 1);
}

/** Grades every gap. -> { state: 'empty' | 'correct' | 'some', right: boolean[] } */
export function gradeGaps(answers, typed) {
  if (!typed.some((t) => String(t ?? '').trim())) return { state: 'empty', right: answers.map(() => false) };
  const right = answers.map((a, i) => gapRight(a, typed[i]));
  return { state: right.every(Boolean) ? 'correct' : 'some', right };
}

const STOP = new Set(['that', 'this', 'with', 'from', 'they', 'their', 'there', 'which', 'when', 'what', 'have', 'more', 'than', 'into', 'some', 'also', 'because', 'about', 'will', 'would', 'should', 'could', 'each', 'other', 'such', 'only', 'does', 'mark', 'marks', 'e.g.']);
const words = (s) => String(s).toLowerCase().replace(/\*\*/g, '').match(/[a-z0-9]+/g) || [];

/**
 * For a written answer: which mark points the typed answer seems to make (most of the point's key words appear).
 * Only a hint for self-marking: the student still decides.
 */
export function pointHints(points, typed) {
  const have = words(typed).map((w) => w.replace(/s$/, ''));
  return points.map((p) => {
    const key = [...new Set(words(p).filter((w) => w.length >= 4 && !STOP.has(w)).map((w) => w.replace(/s$/, '')))];
    if (!key.length) return false;
    const hit = key.filter((k) => have.some((h) => h === k || (k.length >= 6 && h.startsWith(k.slice(0, 5))))).length;
    return hit / key.length >= 0.5;
  });
}
