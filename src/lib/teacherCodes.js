// Teacher identification codes (Firebase). A school administrator issues a code carrying a teacher's name, subjects
// and school; the teacher enters it once at sign-up. The code itself is never stored: its document id is the
// SHA-256 of the code, so only someone who knows the code can find it. firestore.rules enforces every step.
import { getClient, getStatus, refreshProfile } from './cloud.js';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no look-alikes (0/O, 1/I)
const CODE_LENGTH = 10;
const VALID_DAYS = 30;

/** Upper-cases and strips anything that is not a letter or digit, as the code is typed. */
export const cleanCode = (v) => String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);

/** SHA-256 of the cleaned code, as 64 hex characters: the code's document id. */
export async function codeId(code) {
  const bytes = new TextEncoder().encode(cleanCode(code));
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** A new random code, e.g. "K7MQ2XRP4B". */
export function newCode() {
  const r = crypto.getRandomValues(new Uint8Array(CODE_LENGTH));
  return [...r].map((n) => ALPHABET[n % ALPHABET.length]).join('');
}

const INVALID = 'That teacher identification code is not valid. Check it, or ask your school for a new one.';

/** Turns the signed-in student account into the teacher named on the code. */
export async function redeemTeacherCode(code) {
  const c = await getClient();
  const me = getStatus().user;
  if (!c || !me) throw new Error('Sign in first.');
  const { F, db } = c;
  const id = await codeId(code);
  const ref = F.doc(db, 'teacherCodes', id);
  let snap;
  try {
    snap = await F.getDoc(ref);
  } catch {
    throw new Error('Could not check the code. Check your connection and try again.');
  }
  const d = snap.exists() ? snap.data() : null;
  if (!d || d.usedBy || d.expiresAt.toMillis() < Date.now() || (d.email && d.email !== me.email)) throw new Error(INVALID);
  const b = F.writeBatch(db);
  b.update(ref, { usedBy: me.id, usedAt: F.serverTimestamp() });
  b.update(F.doc(db, 'users', me.id), { role: 'teacher', codeId: id, name: d.name, subjects: d.subjects, schoolId: d.schoolId });
  try {
    await b.commit();
  } catch (e) {
    if (e?.code === 'permission-denied') throw new Error(INVALID);
    throw new Error('Could not activate teacher access. Check your connection and try again.');
  }
  await refreshProfile();
}

// ---- school administrator ----------------------------------------------------------------------------------------
/** Issues a code for the admin's school. Returns the plain code, which is shown once and never stored. */
export async function issueTeacherCode({ name, subjects, email }) {
  const { F, db } = await getClient();
  const { user, profile } = getStatus();
  const code = newCode();
  await F.setDoc(F.doc(db, 'teacherCodes', await codeId(code)), {
    schoolId: profile.school_id,
    name: String(name).trim().slice(0, 80),
    subjects,
    email: email ? String(email).trim().toLowerCase() : null,
    createdBy: user.id,
    createdAt: F.serverTimestamp(),
    expiresAt: F.Timestamp.fromMillis(Date.now() + VALID_DAYS * 24 * 60 * 60 * 1000),
    usedBy: null,
    usedAt: null,
  });
  return code;
}

/** The codes this admin's school has issued, newest first (without the codes themselves). */
export async function listTeacherCodes() {
  const { F, db } = await getClient();
  const snap = await F.getDocs(F.query(F.collection(db, 'teacherCodes'), F.where('schoolId', '==', getStatus().profile.school_id)));
  const rows = [];
  snap.forEach((d) => {
    const x = d.data();
    rows.push({ id: d.id, name: x.name, subjects: x.subjects, email: x.email, used: !!x.usedBy, created: x.createdAt?.toMillis?.() || 0, expires: x.expiresAt?.toMillis?.() || 0 });
  });
  return rows.sort((a, b) => b.created - a.created);
}

export async function withdrawTeacherCode(id) {
  const { F, db } = await getClient();
  await F.deleteDoc(F.doc(db, 'teacherCodes', id));
}

/** The signed-in user's school name, or ''. */
export async function mySchoolName() {
  const c = await getClient();
  const sid = getStatus().profile?.school_id;
  if (!c || !sid) return '';
  try {
    const snap = await c.F.getDoc(c.F.doc(c.db, 'schools', sid));
    return snap.exists() ? snap.data().name || '' : '';
  } catch {
    return '';
  }
}
