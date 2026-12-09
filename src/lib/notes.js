// Makes dense note bullets easier to read: a long bullet that packs several facts into one line is shown as
// one fact per line. Pure function, so the lessons, the textbook and the tests all use the same rule.

const LONG = 110; // shorter bullets read fine as they are
const ABBR = /(?:\be\.g|\bi\.e|\betc|\bvs|\bapprox|\bcf|\bno|\bfig|\bDr|\bMr|\bMrs|\bMs|\bSt)\.$/i;

/** Splits a bullet into its sentences when it is long. Returns an array of one or more strings. */
export function splitPoint(text) {
  const s = String(text ?? '');
  const proCon = /[.]\s[−–]\s/.test(s); // "+ good points. − bad points" always reads better on two lines
  if ((s.length <= LONG && !proCon) || s.includes('[[')) return [s];
  const out = [];
  let start = 0;
  // a sentence ends at . ! ? or ; followed by a space and a capital letter, a digit, a **bold** term or a +/− pro-con marker
  const re = /[.!?;](?=\s+(?:\*\*|[A-Z0-9(“"]|[+−–]\s))/g;
  let m;
  while ((m = re.exec(s))) {
    const end = m.index + 1;
    const piece = s.slice(start, end).trim();
    if (ABBR.test(piece) || piece.length < 18) continue; // "e.g." or a fragment too short to stand alone
    if (!balancedBold(piece)) continue; // never cut through a **bold** span
    out.push(piece.endsWith(';') ? piece.slice(0, -1) : piece);
    start = end;
  }
  const rest = s.slice(start).trim();
  if (rest) {
    if (out.length && rest.length < 18) out[out.length - 1] += ` ${rest}`;
    else out.push(rest);
  }
  return out.length > 1 ? out : [s];
}

const balancedBold = (t) => (t.match(/\*\*/g) || []).length % 2 === 0;
