// The correct answer and the reason for it, as plain text, for any question type. Used by the end-of-lesson
// "What to revise" list, so a student sees exactly what they got wrong and why. Pure, so it is easy to test.

const clean = (s) => String(s ?? '').replace(/\*\*/g, '').replace(/\[\[[A-Z]\|([\s\S]*?)\]\]/g, '$1').trim();
const list = (v) => (Array.isArray(v) ? v : v ? [v] : []);
const TFD = { true: 'True', false: 'False', depends: 'It depends' };
/** Drops a bare "Correct." label from an option's reason: it says nothing once the answer is shown. */
const reason = (s) => { const t = clean(s).replace(/^(correct|right|yes)\s*[.:!—-]?\s*/i, ''); return t.charAt(0).toUpperCase() + t.slice(1); };

/** { answer, why } for a question, or null when there is nothing sensible to show. */
export function answerOf(q) {
  if (!q) return null;
  switch (q.type) {
    case 'mcq':
    case 'paper': {
      const o = q.options?.[q.answer];
      if (o) return { answer: clean(o.text), why: reason(o.why) };
      if (q.answer == null) return null;
      const letter = typeof q.answer === 'number' ? 'ABCD'[q.answer] : String(q.answer);
      return { answer: `Option ${letter}`, why: clean(q.why) };
    }
    case 'multi':
      return { answer: (q.options || []).filter((o) => o.correct).map((o) => clean(o.text)).join('; '), why: clean(q.explain) };
    case 'match':
      return { answer: (q.pairs || []).map((p) => `${clean(p.left)} → ${clean(p.right)}`).join('; '), why: clean(q.explain) };
    case 'cloze': {
      const filled = q.text ? list(q.answers).reduce((t, w) => t.replace('___', w), String(q.text)) : '';
      return { answer: filled && !filled.includes('___') ? clean(filled) : list(q.answers).join(', '), why: clean(q.explain) };
    }
    case 'order':
      return { answer: list(q.steps).map((s, i) => `${i + 1}. ${clean(s)}`).join('  '), why: clean(q.explain) };
    case 'scenario': {
      const best = (q.decisions || []).find((d) => d.best);
      return best ? { answer: clean(best.text), why: reason(best.outcome || q.explain) } : null;
    }
    case 'calc':
      return { answer: `${q.answer}${q.unit ? ` ${q.unit}` : ''}`, why: [q.formula && `Use ${clean(q.formula)}.`, ...list(q.steps).map(clean)].filter(Boolean).join(' ') };
    case 'tfd':
      return { answer: TFD[q.answer] || String(q.answer), why: clean(q.explain) };
    case 'written': // a past-paper picture question: its mark scheme is a picture too
      return { answer: 'See the mark scheme for this question.', why: '' };
    case 'short':
      return { answer: clean(q.model || list(q.points).join('; ')), why: list(q.points).length ? `Mark points: ${list(q.points).map(clean).join('; ')}.` : '' };
    default:
      return null;
  }
}

/** The question's own text, without markup, for a short label. */
export const stemOf = (q) => clean(q?.q || q?.prompt || q?.src || 'Question');
