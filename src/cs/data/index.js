// Cambridge IGCSE Computer Science 0478 — content map.
// Each unit has lessons made of knowledge bytes (notes, optional diagram, then one test) and a practice pool per lesson.
import { unit1, unit2 } from './units/cs1.js';
import { unit3, unit4 } from './units/cs2.js';
import { unit5, unit6 } from './units/cs3.js';

export const units = [unit1, unit2, unit3, unit4, unit5, unit6];

// Diagrams for bytes that did not have one: 'lessonId|byte title' -> figure. Checked on load, so a renamed byte fails loudly.
const FIGURES = {
  'c1-binops|Binary addition': { svg: 'csBinaryAdd', caption: 'Binary addition with carries, and overflow' },
  'c1-compress|Run-length encoding (RLE)': { svg: 'csRle', caption: 'Run-length encoding of one row of pixels' },
  'c2-packets|Serial, parallel and duplex': { svg: 'csTransmission', caption: 'Serial and parallel; simplex, half-duplex and full-duplex' },
  'c2-errors|Parity check': { svg: 'csParity', caption: 'An even parity check catching a flipped bit' },
  'c3-io|Sensors and control': { svg: 'csControl', caption: 'A control system with a feedback loop' },
  'c4-sw|Languages and translators': { svg: 'csTranslators', caption: 'Compiler and interpreter compared' },
  'c4-net|MAC addresses, IP addresses and DNS': { svg: 'csDns', caption: 'How DNS finds a web page' },
  'c4-sec|Encryption': { svg: 'csEncryption', caption: 'Symmetric and asymmetric encryption' },
  'c4-ai|Automated systems and AI': { svg: 'csExpert', caption: 'The parts of an expert system' },
  'c5-algo|Searching and sorting': { svg: 'csBubble', caption: 'One pass of a bubble sort' },
  'c5-prog|Selection and iteration': { svg: 'csLoop', caption: 'A count-controlled loop as a flowchart and pseudocode' },
  'c6-db|Tables, fields and keys': { svg: 'csDbTable', caption: 'A table, its fields, records and primary key' },
};
const figsLeft = new Set(Object.keys(FIGURES));
for (const unit of units) {
  for (const sub of unit.submodules) {
    for (const card of sub.cards) {
      const key = `${sub.id}|${card.title}`;
      if (FIGURES[key] && !card.fig && figsLeft.has(key)) { card.fig = FIGURES[key]; figsLeft.delete(key); }
    }
  }
}
if (figsLeft.size) throw new Error(`figures: not found: ${[...figsLeft].join(', ')}`);

/** Flat lookup: question id -> { unit, sub, challenge, qid }. Card tests: `subId:c<cardIndex>.<testIndex>`. */
export const questionIndex = (() => {
  const map = {};
  for (const unit of units) {
    for (const sub of unit.submodules) {
      (sub.challenges || []).forEach((challenge, i) => {
        const qid = `${sub.id}:${i}`;
        map[qid] = { unit, sub, challenge, qid };
      });
      sub.cards.forEach((card, ci) =>
        card.tests.forEach((challenge, ti) => {
          const qid = `${sub.id}:c${ci}.${ti}`;
          map[qid] = { unit, sub, challenge, qid };
        }),
      );
    }
  }
  return map;
})();

/** Question ids belonging to a lesson. */
export const subQuestionIds = (sub) => [
  ...sub.cards.flatMap((card, ci) => card.tests.map((_, ti) => `${sub.id}:c${ci}.${ti}`)),
  ...(sub.challenges || []).map((_, i) => `${sub.id}:${i}`),
];
