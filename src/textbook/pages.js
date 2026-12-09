// Lays a chapter out on book pages of a fixed size. Pure functions, so the tests can run them in Node.
//
// Heights are estimated from the text length and the page width, never measured, so the same chapter always has the
// same pages at the same size. Estimates lean high: a page that is too full scrolls inside itself, it never cuts text.
import { splitPoint } from '../lib/notes.js';

const LINE = 27;
const strip = (s) => String(s ?? '').replace(/\*\*|\{\{|\}\}|\[\[[A-Z]\||\]\]/g, '');
const list = (v) => (Array.isArray(v) ? v : v ? [v] : []);

/** Estimated height in px of one block on a page `w` px wide. */
export function blockHeight(b, w) {
  const cpl = Math.max(18, Math.floor(w / 8.8)); // characters per line at the body font size
  const lines = (s, c = cpl) => Math.max(1, Math.ceil(strip(s).length / Math.max(12, c)));
  const figure = Math.round(w * 0.47) + 56;
  switch (b.type) {
    case 'h3': return 18 + lines(b.text, cpl * 0.75) * 30;
    case 'p': return lines(b.text) * LINE + 16;
    case 'list': return 12 + list(b.items).reduce((h, t) => h + splitPoint(t).reduce((a, x) => a + lines(x, cpl - 4) * LINE, 0) + 8, 0);
    case 'eq': return 84;
    case 'callout': return 54 + lines(b.text, cpl - 4) * 25;
    case 'figure': return figure;
    case 'proscons': return list(b.options).reduce((h, o) => h + 64 + [...list(o.pros), ...list(o.cons)].reduce((a, x) => a + lines(x, cpl - 8) * 24 + 4, 0), 0);
    case 'example': return 90 + [b.stem, b.question].filter(Boolean).reduce((a, x) => a + lines(x, cpl - 6) * 25, 0)
      + [...list(b.answer), ...list(b.notes)].reduce((a, x) => a + lines(x, cpl - 6) * 25 + 4, 0);
    case 'worked': return 140 + list(b.steps).length * 56;
    case 'interaction': return 460;
    case 'retrieval': return list(b.prompts).reduce((h, p) => h + 190 + lines(p.q, cpl - 6) * 26, 0);
    case 'practice': return list(b.items).reduce((h, q) => h + practiceHeight(q, w, cpl, lines) + (q.fig ? figure : 0), 0);
    default: return 60;
  }
}

function practiceHeight(q, w, cpl, lines) {
  const head = 70 + lines(q.q, cpl - 6) * 26;
  if (q.kind === 'mcq') return head + q.options.reduce((a, o) => a + 26 + lines(o.text, cpl - 8) * 24, 0) + 64;
  if (q.kind === 'gap') return head + lines(q.text, cpl - 10) * 44 + 120;
  if (q.kind === 'write') return head + 220;
  return head + 150; // number
}

/** Splits a block that is taller than a page into smaller blocks (a list by its items, practice by its questions). */
function pieces(b) {
  if (b.type === 'list' && b.items.length > 1) return b.items.map((t, i) => ({ ...b, items: [t], start: (b.start || 1) + i }));
  if (b.type === 'practice') return b.items.map((q, i) => ({ ...b, items: [q], first: (b.first || 0) + i, total: b.total || b.items.length }));
  if (b.type === 'retrieval' && b.prompts.length > 1) return b.prompts.map((p, i) => ({ ...b, prompts: [p], first: (b.first || 0) + i }));
  return [b];
}

/** Groups a section's blocks into chunks that should stay together: a heading with what follows it, one question each. */
function chunks(blocks) {
  const out = [];
  let cur = null;
  const flush = () => { if (cur && cur.length) out.push(cur); cur = null; };
  for (const b of blocks) {
    if (b.type === 'h3') { flush(); cur = [b]; continue; }
    if (b.type === 'practice' || b.type === 'retrieval') {
      const ps = b.type === 'practice'
        ? b.items.map((q, i) => ({ ...b, items: [q], first: i, total: b.items.length }))
        : b.prompts.map((p, i) => ({ ...b, prompts: [p], first: i }));
      ps.forEach((p, i) => { if (i === 0 && cur) { cur.push(p); flush(); } else out.push([p]); });
      continue;
    }
    if (!cur) cur = [];
    cur.push(b);
  }
  flush();
  return out;
}

/**
 * -> pages: [{ section, items: [{ kind: 'cover' | 'heading' | 'block' | 'summary' | 'terms' | 'end', ... }] }]
 * `width` and `height` are the usable inside of one page.
 */
export function paginate(ch, { width, height }) {
  const pages = [];
  let page = null;
  let used = 0;
  const open = (section) => { page = { section, items: [] }; pages.push(page); used = 0; };
  const put = (item, h) => {
    if (page.items.length && used + h > height) open(page.section);
    page.items.push(item);
    used += h;
  };
  const putChunk = (chunk) => {
    const hs = chunk.map((b) => blockHeight(b, width));
    const total = hs.reduce((a, b) => a + b, 0);
    if (total <= height || chunk.length === 1 && pieces(chunk[0]).length === 1) {
      if (page.items.length && used + total > height) open(page.section);
      chunk.forEach((b, i) => { page.items.push({ kind: 'block', block: b }); used += hs[i]; });
      return;
    }
    // too tall for one page: lay it out piece by piece, keeping a heading with the piece after it
    const flat = chunk.flatMap(pieces);
    for (let i = 0; i < flat.length; i++) {
      const b = flat[i];
      if (b.type === 'h3' && flat[i + 1]) {
        const h = blockHeight(b, width) + blockHeight(flat[i + 1], width);
        if (page.items.length && used + h > height) open(page.section);
        page.items.push({ kind: 'block', block: b }, { kind: 'block', block: flat[i + 1] });
        used += h;
        i++;
        continue;
      }
      put({ kind: 'block', block: b }, blockHeight(b, width));
    }
  };

  open('cover');
  page.items.push({ kind: 'cover' });

  for (const s of ch.sections) {
    open(s.id);
    put({ kind: 'heading', id: s.id, title: s.title }, 62);
    for (const c of chunks(s.blocks)) putChunk(c);
  }

  open('summary');
  put({ kind: 'heading', id: 'summary', title: 'Summary' }, 70);
  ch.summary.forEach((t) => put({ kind: 'block', block: { type: 'list', items: [t] } }, blockHeight({ type: 'list', items: [t] }, width)));

  if (ch.glossary.length) {
    open('terms');
    put({ kind: 'heading', id: 'terms', title: 'Key terms' }, 70);
    for (let i = 0; i < ch.glossary.length; i += 3) {
      const terms = ch.glossary.slice(i, i + 3);
      put({ kind: 'terms', terms }, terms.reduce((a, g) => a + 40 + Math.ceil(g.def.length / Math.floor(width / 8.8)) * 24, 0));
    }
  }

  open('end');
  page.items.push({ kind: 'end' });
  return pages;
}

/** The first page of a section, or 0. */
export const pageOfSection = (pages, id) => Math.max(0, pages.findIndex((p) => p.section === id));
