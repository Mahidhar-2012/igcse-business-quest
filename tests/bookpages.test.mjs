// The textbook as a book: page layout, and the typed-answer checks.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SOURCES, buildChapters } from '../src/textbook/sources.js';
import { paginate, pageOfSection, blockHeight } from '../src/textbook/pages.js';
import { gapRight, gradeGaps, pointHints } from '../src/textbook/check.js';

const SIZES = [{ width: 540, height: 760 }, { width: 330, height: 560 }];

test('every block and every question lands on a page, in order, at both page sizes', async () => {
  for (const id of ['cs', 'biology', 'business', 'english']) {
    for (const ch of await buildChapters(id)) {
      const want = ch.sections.flatMap((s) => s.blocks.flatMap((b) => (b.type === 'practice' ? b.items.map((q) => q.id) : b.type === 'list' ? b.items : b.type === 'retrieval' ? b.prompts.map((p) => p.q) : [b])));
      for (const size of SIZES) {
        const pages = paginate(ch, size);
        assert.equal(pages[0].items[0].kind, 'cover');
        assert.equal(pages.at(-1).items[0].kind, 'end');
        const got = pages.flatMap((p) => p.items).filter((it) => it.kind === 'block' && it.block.type !== 'list' || it.kind === 'block' && !ch.summary.includes(it.block.items[0]))
          .flatMap((it) => { const b = it.block; return b.type === 'practice' ? b.items.map((q) => q.id) : b.type === 'list' ? b.items : b.type === 'retrieval' ? b.prompts.map((p) => p.q) : [b]; });
        assert.deepEqual(got.map((x) => (typeof x === 'object' ? x.type : x)), want.map((x) => (typeof x === 'object' ? x.type : x)), `${id} ${ch.id} at ${size.width}px`);
        for (const s of ch.sections) assert.equal(pages[pageOfSection(pages, s.id)].items[0].kind, 'heading', `${s.id} starts on a new page`);
      }
    }
  }
});

test('pages are not overfilled, except by a single piece that is taller than a page', async () => {
  for (const ch of await buildChapters('chemistry')) {
    const size = SIZES[0];
    for (const p of paginate(ch, size)) {
      const blocks = p.items.filter((it) => it.kind === 'block').map((it) => it.block);
      const h = blocks.reduce((a, b) => a + blockHeight(b, size.width), 0) + (p.items[0].kind === 'heading' ? 62 : 0);
      assert.ok(h <= size.height || blocks.length <= 2, `${ch.id} page of ${p.section} is ${h}px`);
    }
  }
});

test('question numbers carry over when a quick check spreads across pages', async () => {
  const [ch] = await buildChapters('economics');
  const qs = paginate(ch, SIZES[1]).flatMap((p) => p.items).filter((it) => it.kind === 'block' && it.block.type === 'practice').map((it) => it.block);
  assert.ok(qs.every((b) => b.items.length === 1 && Number.isInteger(b.first) && b.total >= 1));
  assert.ok(qs.some((b) => b.first > 0));
});

test('every section of a question-based subject has a typed question (written, gap-fill or number)', async () => {
  for (const id of Object.keys(SOURCES).filter((s) => !['english', 'business'].includes(s))) {
    for (const ch of await buildChapters(id)) {
      for (const s of ch.sections) {
        const kinds = s.blocks.filter((b) => b.type === 'practice').flatMap((b) => b.items.map((q) => q.kind));
        assert.ok(kinds.some((k) => k !== 'mcq'), `${id} ${s.id}: only multiple choice (${kinds.join(', ')})`);
      }
    }
  }
});

test('gap answers forgive case, "the", number words and one typo in a long word', () => {
  assert.ok(gapRight('four', '4'));
  assert.ok(gapRight('nibble', ' Nibble. '));
  assert.ok(gapRight('the nucleus', 'nucleus'));
  assert.ok(gapRight('permanently', 'permanantly'));
  assert.ok(!gapRight('can', 'cannot'));
  assert.ok(!gapRight('cell', 'call'), 'short words must be exact');
  assert.ok(!gapRight('16', '61'));
  assert.deepEqual(gradeGaps(['a1', 'b2'], ['', '']).state, 'empty');
  assert.deepEqual(gradeGaps(['price', 'signals'], ['price', 'wrong']), { state: 'some', right: [true, false] });
});

test('mark-point hints tick only points the answer actually makes', () => {
  const pts = ['Any arrangement where buyers and sellers', 'come together to exchange goods and services'];
  assert.deepEqual(pointHints(pts, 'buyers and sellers in an arrangement'), [true, false]);
  assert.deepEqual(pointHints(pts, ''), [false, false]);
  assert.deepEqual(pointHints(pts, 'A market is any arrangement where buyers and sellers come together to exchange goods and services.'), [true, true]);
});
