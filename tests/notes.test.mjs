// Dense note bullets are shown one fact per line, without breaking abbreviations, decimals or **bold** terms.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitPoint } from '../src/lib/notes.js';

test('a long bullet with several facts becomes one fact per line', () => {
  const lines = splitPoint('**Carbohydrates** (bread, rice): energy. **Fats** (butter, nuts): energy store and insulation. **Proteins** (meat, beans): growth and repair.');
  assert.equal(lines.length, 3);
  assert.ok(lines[1].startsWith('**Fats**'));
});

test('short bullets, abbreviations and decimals are left alone', () => {
  assert.deepEqual(splitPoint('A short point. It stays.'), ['A short point. It stays.']);
  const lines = splitPoint('Large firms, e.g. big supermarkets, benefit from bulk buying. The price is 2.5 dollars per unit, so the cost of each unit falls as output rises.');
  assert.equal(lines.length, 2);
  assert.ok(lines[0].includes('e.g. big supermarkets'));
});

test('a pro and con bullet is split into its two halves', () => {
  assert.deepEqual(splitPoint('+ Cheap and quick. − May be out of date.'), ['+ Cheap and quick.', '− May be out of date.']);
});

test('no text is lost when a bullet is split', () => {
  const s = 'A **horizontal line** = at rest. A **straight sloping line** = constant speed. A **curve getting steeper** = accelerating; **flattening** = decelerating.';
  const strip = (t) => t.replace(/[\s;]/g, '');
  assert.equal(strip(splitPoint(s).join(' ')), strip(s));
});
