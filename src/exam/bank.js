// Every structured question in the app, by id, with its subject. The marking server is built from this.
import { unit1Structured as physicsUnit1 } from '../physics/data/structured.js';

const SETS = [['physics', 'p1-sq', physicsUnit1]];

export const STRUCTURED_BANK = Object.fromEntries(
  SETS.flatMap(([subject, setId, qs]) => qs.map((q) => [q.id, { ...q, subject, setId }])),
);
