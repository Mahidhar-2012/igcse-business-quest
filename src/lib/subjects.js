import { SUBJECTS_META } from '../subjects.meta.js';

/** Subject metadata by id ('physics', 'gp', ...). */
export const SUBJECT_BY_ID = Object.fromEntries(SUBJECTS_META.map((s) => [s.id, s]));
