// Password rules for student and teacher accounts. The same rules are switched on in the Firebase project
// (Authentication -> Settings -> Password policy), so Firebase enforces them too; this file only drives the live
// checklist and blocks obviously invalid sign-ups before they are sent.

// Firebase's allowed special characters (its password policy's list), so the checklist never says yes to a
// character the server would not count. Note that + and = are not on Firebase's list.
const SYMBOL = /[\^$*.[\]{}()?"!@#%&/\\,><':;|_~`-]/;

export const PASSWORD_RULES = [
  { id: 'length', label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { id: 'upper', label: 'An uppercase letter (A–Z)', test: (p) => /[A-Z]/.test(p) },
  { id: 'lower', label: 'A lowercase letter (a–z)', test: (p) => /[a-z]/.test(p) },
  { id: 'digit', label: 'A number (0–9)', test: (p) => /[0-9]/.test(p) },
  { id: 'symbol', label: 'A special character, such as ! @ # ?', test: (p) => SYMBOL.test(p) },
];

export const checkPassword = (password = '') => PASSWORD_RULES.map((r) => ({ id: r.id, label: r.label, ok: r.test(password) }));

export const passwordOk = (password = '') => PASSWORD_RULES.every((r) => r.test(password));

/** The first thing wrong with a new password and its confirmation, or '' when both are fine. */
export function newPasswordProblem(password = '', confirm = '') {
  if (!passwordOk(password)) return 'Your password does not meet all the requirements yet.';
  if (password !== confirm) return 'The two passwords do not match.';
  return '';
}
