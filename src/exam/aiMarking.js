// AI marking of a structured answer, as plain functions shared by the server and the tests.
// The model never decides the score: it says which mark-scheme lines the answer earns and what it read.
// The score is then computed here with the same rules as self-marking (partScore), so it can be checked.
import { partScore, levelScore, totalMarks } from './structured.js';

export const MARKER_VERSION = 2;

/** JSON Schema the model's reply must follow (structured output). */
export const RESULT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['readable', 'parts', 'overall_feedback'],
  properties: {
    readable: { type: 'boolean', description: 'false if the photos are not a written answer to this question, or none of it can be read' },
    parts: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['label', 'transcript', 'awarded', 'level_marks', 'feedback', 'unreadable'],
        properties: {
          label: { type: 'string' },
          level_marks: {
            type: 'array',
            description: 'only for parts marked by levels: one entry per level (e.g. Content, Language); empty otherwise',
            items: {
              type: 'object',
              additionalProperties: false,
              required: ['name', 'band', 'mark'],
              properties: { name: { type: 'string' }, band: { type: 'string' }, mark: { type: 'integer' } },
            },
          },
          transcript: { type: 'string', description: 'exactly what the student wrote for this part, including working; empty if nothing' },
          awarded: { type: 'array', items: { type: 'integer' }, description: 'numbers of the mark-scheme lines this answer earns' },
          feedback: { type: 'string', description: 'one or two sentences to the student: what earned marks and what was missing' },
          unreadable: { type: 'boolean', description: 'true if the handwriting for this part cannot be read with confidence' },
        },
      },
    },
    overall_feedback: { type: 'string', description: 'two sentences at most: the main thing to fix next time' },
  },
};

export const SYSTEM_PROMPT = `You are an experienced Cambridge IGCSE examiner marking one student's answer to a structured question.
Mark only against the mark scheme you are given. For each part, list the numbers of the scheme lines the answer earns.
Rules:
- B1: award only if the point is clearly made. Vague or partly correct wording does not earn it. Respect "do not accept".
- C1: method marks. If the final answer (A1) is correct you may leave C1 lines out; they are given automatically.
- A1: the final value must be right and must have a correct unit unless the question gives the unit. Respect "also accept".
- Error carried forward (ecf): if a part allows ecf and the student correctly used their own wrong earlier answer, award the A1.
- Read the handwriting carefully and copy into "transcript" what is actually written. Never guess at a word or number you cannot read: mark that part unreadable and award nothing for it.
- If the photos are not this question, or are blank, set readable to false.
- Parts marked by LEVELS (extended writing, summaries): for each level, first choose the band whose description fits best, then the mark within that band. Judge each level on its own: content (task, points, relevance, development, register for the reader) and language (range, accuracy, organisation). Put these in level_marks and leave awarded empty. A clearly memorised or off-task answer earns little for content however good the language. Note word counts: far too short usually cannot fully cover the task; being a little over is not penalised by itself.
- For reading answers, spelling slips are fine if the meaning is clear; copying a long chunk of the text that does not answer the question does not earn the mark.
- Feedback speaks to the student in plain, kind, specific words. Do not reveal the full model answer; point to what was missing.`;

/** The question and its numbered scheme, as the model sees it. Lines are numbered from 1 within each part. */
export function questionText(question) {
  const lines = [`QUESTION: ${question.title}`, `STEM: ${question.stem}`, ''];
  for (const p of question.parts) {
    lines.push(`PART ${p.label} [${p.marks} mark${p.marks > 1 ? 's' : ''}]: ${p.q}`);
    if (p.levels) {
      lines.push('  Marked by LEVELS:');
      for (const l of p.levels) {
        lines.push(`  ${l.name} (out of ${l.max}):`);
        for (const b of l.bands) lines.push(`    ${b.from === b.to ? b.from : `${b.from}-${b.to}`}: ${b.desc}`);
      }
      if (p.points?.length) lines.push(`  Content points the answer should cover (any wording): ${p.points.map((x, i) => `(${i + 1}) ${x}`).join('; ')}`);
      if (p.words) lines.push(`  Target length: ${p.words}`);
      lines.push('');
      continue;
    }
    if (p.scheme.length > p.marks) lines.push(`  (any ${p.marks} of the following lines)`);
    p.scheme.forEach((m, i) => {
      let t = `  ${i + 1}. ${m.code} ${m.text}`;
      if (m.accept?.length) t += ` | also accept: ${m.accept.join('; ')}`;
      if (m.reject?.length) t += ` | do not accept: ${m.reject.join('; ')}`;
      if (m.note) t += ` | note: ${m.note}`;
      lines.push(t);
    });
    if (p.ecf) lines.push(`  (error carried forward allowed from part ${p.ecf})`);
    lines.push('');
  }
  if (question.note) lines.push(`GENERAL: ${question.note}`);
  return lines.join('\n');
}

export const MAX_TYPED = 3000;
export const wordsIn = (t) => String(t || '').trim().split(/\s+/).filter(Boolean).length;

/** The user-turn text that goes with the photos (or with typed answers). */
export function answerText(question, typed = {}, photoCount = 0) {
  const parts = [questionText(question)];
  if (photoCount) parts.push(`The student's handwritten answer is in the ${photoCount} photo${photoCount > 1 ? 's' : ''} above.`);
  const typedParts = question.parts.filter((p) => typed[p.label]?.trim());
  if (typedParts.length) {
    parts.push('The student typed these answers:');
    for (const p of typedParts) parts.push(`PART ${p.label}${p.levels ? ` (${wordsIn(typed[p.label])} words)` : ''}: ${typed[p.label].trim().slice(0, MAX_TYPED)}`);
  }
  parts.push('Mark the answer. Reply with the JSON only.');
  return parts.join('\n\n');
}

/**
 * Turns the model's reply into a checked result. Anything malformed is dropped, never trusted:
 * unknown parts are ignored, line numbers out of range are removed, missing parts score 0 and are flagged.
 */
export function applyResult(question, ai) {
  const byLabel = new Map((ai?.parts || []).map((p) => [String(p.label).replace(/\s+/g, ''), p]));
  const parts = question.parts.map((p) => {
    const r = byLabel.get(p.label) || byLabel.get(p.label.replace(/[()]/g, '')) || null;
    const unreadable = !r || !!r.unreadable || ai?.readable === false;
    if (p.levels) {
      const given = new Map((r?.level_marks || []).map((l) => [String(l.name).toLowerCase(), l]));
      const levels = p.levels.map((l) => {
        const g = given.get(l.name.toLowerCase());
        const mark = unreadable || !g || !Number.isFinite(Number(g.mark)) ? 0 : Math.max(0, Math.min(l.max, Math.round(Number(g.mark))));
        return { name: l.name, max: l.max, mark, band: String(g?.band || '').slice(0, 40) };
      });
      return {
        label: p.label,
        ticks: [],
        levels,
        got: levelScore(p, Object.fromEntries(levels.map((l) => [l.name, l.mark]))),
        marks: p.marks,
        transcript: String(r?.transcript || '').slice(0, 3000),
        feedback: String(r?.feedback || (r ? '' : 'This part was not marked.')).slice(0, 900),
        unreadable,
      };
    }
    const idx = unreadable ? [] : [...new Set((r.awarded || []).filter((n) => Number.isInteger(n) && n >= 1 && n <= p.scheme.length).map((n) => n - 1))].sort((a, b) => a - b);
    const ticks = new Set(idx);
    return {
      label: p.label,
      ticks: idx,
      got: partScore(p, ticks),
      marks: p.marks,
      transcript: String(r?.transcript || '').slice(0, 3000),
      feedback: String(r?.feedback || (r ? '' : 'This part was not marked.')).slice(0, 600),
      unreadable,
    };
  });
  const got = parts.reduce((n, p) => n + p.got, 0);
  const total = totalMarks(question);
  return {
    readable: ai?.readable !== false,
    parts,
    got,
    total,
    pct: Math.round((got / total) * 100),
    feedback: String(ai?.overall_feedback || '').slice(0, 600),
    needsReview: ai?.readable === false || parts.some((p) => p.unreadable),
  };
}

/**
 * Test stand-in for the AI, used on the emulator and in tests. It is deliberately simple and says so:
 * typed answers are checked for the A1 value and for key words of B1 lines; photos are not read at all.
 */
export function standInMarker(question, typed = {}, photoCount = 0) {
  const words = (s) => (s.toLowerCase().match(/[a-z]{4,}/g) || []);
  const num = (s) => (s.match(/-?\d+(?:\.\d+)?/) || [])[0];
  return {
    readable: true,
    overall_feedback: 'Marked by the test stand-in, not a real examiner. Real marking comes from the AI once it is switched on.',
    parts: question.parts.map((p) => {
      const ans = (typed[p.label] || '').toLowerCase();
      if (!ans.trim()) return { label: p.label, transcript: photoCount ? '(stand-in: the photo is not read)' : '', awarded: [], level_marks: [], feedback: 'No typed answer.', unreadable: photoCount > 0 };
      if (p.levels) {
        const share = Math.min(1, wordsIn(ans) / 150);
        return { label: p.label, transcript: typed[p.label], awarded: [], level_marks: p.levels.map((l) => ({ name: l.name, band: 'stand-in', mark: Math.round(l.max * share * 0.6) })), feedback: 'Stand-in mark from length only.', unreadable: false };
      }
      const awarded = [];
      p.scheme.forEach((m, i) => {
        if (m.code === 'A1') {
          const want = num(m.text);
          const got = ans.match(/-?\d+(?:\.\d+)?/g) || [];
          if (want && got.some((g) => Math.abs(Number(g) - Number(want)) <= Math.abs(Number(want)) * 0.02)) awarded.push(i + 1);
        } else if (m.code === 'B1') {
          const key = words(m.text);
          const hits = key.filter((w) => ans.includes(w)).length;
          if (key.length && hits / key.length >= 0.5) awarded.push(i + 1);
        }
      });
      return { label: p.label, transcript: typed[p.label], awarded, level_marks: [], feedback: awarded.length ? 'Some points found.' : 'The key points were not found.', unreadable: false };
    }),
  };
}
