// Security tests for firestore.rules, run against the local Firestore emulator:  npm run test:rules
// Each check performs a real read or write as a signed-in (or signed-out) user and expects it to succeed or fail.
import { test, before, after, beforeEach } from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import {
  doc, getDoc, setDoc, updateDoc, deleteDoc, addDoc, collection, query, where, getDocs,
  writeBatch, serverTimestamp, Timestamp,
} from 'firebase/firestore';

const DAY = 24 * 60 * 60 * 1000;
const CODE = 'a'.repeat(64);       // physics code, North
const CODE_MAIL = 'b'.repeat(64);  // locked to one email
const CODE_OLD = 'c'.repeat(64);   // expired
const CODE_USED = 'd'.repeat(64);  // already used

let env;

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-igcse-quest',
    firestore: { rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8') },
  });
});
after(async () => { await env?.cleanup(); });

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    const code = (schoolId, name, subjects, extra = {}) => ({
      schoolId, name, subjects, email: null, createdBy: 'admin1',
      createdAt: Timestamp.now(), expiresAt: Timestamp.fromMillis(Date.now() + 14 * DAY), usedBy: null, usedAt: null, ...extra,
    });
    await setDoc(doc(db, 'schools/north'), { name: 'North School' });
    await setDoc(doc(db, 'schools/south'), { name: 'South School' });
    await setDoc(doc(db, 'users/admin1'), profileOf('school_admin', 'Admin', 'admin@north.test', 'north'));
    await setDoc(doc(db, 'users/admin2'), profileOf('school_admin', 'Admin', 'admin@south.test', 'south'));
    await setDoc(doc(db, `teacherCodes/${CODE}`), code('north', 'Ms Ada North', ['physics']));
    await setDoc(doc(db, `teacherCodes/${CODE_MAIL}`), code('north', 'Mr Ben North', ['maths', 'addmaths'], { email: 'ben@north.test' }));
    await setDoc(doc(db, `teacherCodes/${CODE_OLD}`), code('north', 'Old Code', ['physics'], { expiresAt: Timestamp.fromMillis(Date.now() - DAY) }));
    await setDoc(doc(db, `teacherCodes/${CODE_USED}`), code('north', 'Used Code', ['physics'], { usedBy: 'someone', usedAt: Timestamp.now() }));
  });
});

const profileOf = (role, name, email, schoolId = null, subjects = []) =>
  ({ role, name, email, schoolId, subjects, codeId: null, createdAt: Timestamp.now() });
const as = (uid, email = `${uid}@x.test`) => env.authenticatedContext(uid, { email }).firestore();
const anon = () => env.unauthenticatedContext().firestore();
const signUp = (db, uid, email, extra = {}) => setDoc(doc(db, `users/${uid}`), {
  role: 'student', name: 'Sam', email, schoolId: null, subjects: [], codeId: null, createdAt: serverTimestamp(), ...extra,
});
const student = async (uid, email = `${uid}@x.test`) => {
  const db = as(uid, email);
  await assertSucceeds(signUp(db, uid, email.toLowerCase()));
  return db;
};
/** The redemption the app performs: mark the code used and become that teacher, in one write. */
const redeem = (db, uid, codeId, profile) => {
  const b = writeBatch(db);
  b.update(doc(db, `teacherCodes/${codeId}`), { usedBy: uid, usedAt: serverTimestamp() });
  b.update(doc(db, `users/${uid}`), { role: 'teacher', codeId, ...profile });
  return b.commit();
};
const ADA = { name: 'Ms Ada North', subjects: ['physics'], schoolId: 'north' };

// ---- sign-up -----------------------------------------------------------------------------------------------------
test('a new account can only be created as a plain student, for yourself, with your own email', async () => {
  const db = as('s1', 's1@x.test');
  await assertFails(signUp(db, 's1', 's1@x.test', { role: 'teacher' }));
  await assertFails(signUp(db, 's1', 's1@x.test', { role: 'school_admin' }));
  await assertFails(signUp(db, 's1', 's1@x.test', { schoolId: 'north' }));
  await assertFails(signUp(db, 's1', 's1@x.test', { subjects: ['physics'] }));
  await assertFails(signUp(db, 's1', 's1@x.test', { codeId: CODE }));
  await assertFails(signUp(db, 's1', 'someone.else@x.test'));
  await assertFails(signUp(db, 's2', 's1@x.test'));
  await assertFails(signUp(anon(), 's1', 's1@x.test'));
  await assertSucceeds(signUp(db, 's1', 's1@x.test'));
});

test('a student can change their own name but not their role, school or subjects', async () => {
  const db = await student('s1');
  await assertSucceeds(updateDoc(doc(db, 'users/s1'), { name: 'Sam One' }));
  await assertFails(updateDoc(doc(db, 'users/s1'), { role: 'teacher' }));
  await assertFails(updateDoc(doc(db, 'users/s1'), { schoolId: 'north' }));
  await assertFails(updateDoc(doc(db, 'users/s1'), { subjects: ['physics'] }));
  await assertFails(updateDoc(doc(db, 'users/s1'), { name: 'x'.repeat(81) }));
});

test('profiles are private to their owner', async () => {
  await student('s1');
  await student('s2');
  await assertSucceeds(getDoc(doc(as('s1'), 'users/s1')));
  await assertFails(getDoc(doc(as('s1'), 'users/s2')));
  await assertFails(getDoc(doc(anon(), 'users/s1')));
  await assertFails(getDocs(collection(as('s1'), 'users')));
});

// ---- teacher identification codes ----------------------------------------------------------------------------------
test('a valid code turns a student into that exact teacher and marks the code used', async () => {
  const db = await student('t1');
  await assertSucceeds(redeem(db, 't1', CODE, ADA));
  const me = (await getDoc(doc(db, 'users/t1'))).data();
  if (me.role !== 'teacher' || me.name !== 'Ms Ada North' || me.schoolId !== 'north' || me.subjects.join() !== 'physics') {
    throw new Error(`unexpected teacher profile ${JSON.stringify(me)}`);
  }
});

test('the identity must match the code exactly', async () => {
  const db = await student('t1');
  await assertFails(redeem(db, 't1', CODE, { ...ADA, name: 'Someone Else' }));
  await assertFails(redeem(db, 't1', CODE, { ...ADA, subjects: ['physics', 'chemistry'] }));
  await assertFails(redeem(db, 't1', CODE, { ...ADA, schoolId: 'south' }));
  await assertFails(redeem(db, 't1', CODE, { ...ADA, role: 'school_admin' }));
});

test('you cannot become a teacher without using up a code, or use up a code without becoming its teacher', async () => {
  const db = await student('t1');
  await assertFails(updateDoc(doc(db, 'users/t1'), { role: 'teacher', codeId: CODE, ...ADA }));
  await assertFails(updateDoc(doc(db, `teacherCodes/${CODE}`), { usedBy: 't1', usedAt: serverTimestamp() }));
});

test('codes are single use, expire, and can be locked to one email address', async () => {
  const db1 = await student('t1');
  await assertSucceeds(redeem(db1, 't1', CODE, ADA));
  const db2 = await student('t2');
  await assertFails(redeem(db2, 't2', CODE, ADA));
  await assertFails(redeem(db2, 't2', CODE_USED, { name: 'Used Code', subjects: ['physics'], schoolId: 'north' }));
  await assertFails(redeem(db2, 't2', CODE_OLD, { name: 'Old Code', subjects: ['physics'], schoolId: 'north' }));
  const BEN = { name: 'Mr Ben North', subjects: ['maths', 'addmaths'], schoolId: 'north' };
  await assertFails(redeem(db2, 't2', CODE_MAIL, BEN));
  const ben = await student('t3', 'Ben@North.test');
  await assertSucceeds(redeem(ben, 't3', CODE_MAIL, BEN));
  await assertFails(redeem(db2, 't2', 'e'.repeat(64), ADA)); // a code that does not exist
});

test('a teacher cannot change their name, subjects, school or role', async () => {
  const db = await student('t1');
  await assertSucceeds(redeem(db, 't1', CODE, ADA));
  await assertFails(updateDoc(doc(db, 'users/t1'), { name: 'New Name' }));
  await assertFails(updateDoc(doc(db, 'users/t1'), { subjects: ['physics', 'chemistry'] }));
  await assertFails(updateDoc(doc(db, 'users/t1'), { schoolId: 'south' }));
  await assertFails(updateDoc(doc(db, 'users/t1'), { role: 'school_admin' }));
  await assertFails(updateDoc(doc(db, 'users/t1'), { role: 'student', codeId: null }));
});

test('only a school admin can issue codes, only for their own school, and only well-formed ones', async () => {
  const fresh = (schoolId, extra = {}) => ({
    schoolId, name: 'New Teacher', subjects: ['chemistry'], email: null, createdBy: 'admin1', createdAt: serverTimestamp(),
    expiresAt: Timestamp.fromMillis(Date.now() + 30 * DAY), usedBy: null, usedAt: null, ...extra,
  });
  const admin = as('admin1', 'admin@north.test');
  await assertSucceeds(setDoc(doc(admin, `teacherCodes/${'f'.repeat(64)}`), fresh('north')));
  await assertFails(setDoc(doc(admin, `teacherCodes/${'0'.repeat(64)}`), fresh('south')));
  await assertFails(setDoc(doc(admin, `teacherCodes/${'1'.repeat(64)}`), fresh('north', { subjects: [] })));
  await assertFails(setDoc(doc(admin, `teacherCodes/${'2'.repeat(64)}`), fresh('north', { subjects: ['astrology'] })));
  await assertFails(setDoc(doc(admin, `teacherCodes/${'3'.repeat(64)}`), fresh('north', { usedBy: 'admin1' })));
  await assertFails(setDoc(doc(admin, `teacherCodes/${'4'.repeat(64)}`), fresh('north', { expiresAt: Timestamp.fromMillis(Date.now() + 90 * DAY) })));
  await assertFails(setDoc(doc(admin, 'teacherCodes/short'), fresh('north')));
  const s = await student('s1');
  await assertFails(setDoc(doc(s, `teacherCodes/${'5'.repeat(64)}`), fresh('north', { createdBy: 's1' })));
  const t = await student('t1');
  await assertSucceeds(redeem(t, 't1', CODE, ADA));
  await assertFails(setDoc(doc(t, `teacherCodes/${'6'.repeat(64)}`), fresh('north', { createdBy: 't1' })));
});

test('admins see only their own school\'s codes; nobody else can list codes', async () => {
  await assertSucceeds(getDocs(query(collection(as('admin1', 'admin@north.test'), 'teacherCodes'), where('schoolId', '==', 'north'))));
  await assertFails(getDocs(query(collection(as('admin1', 'admin@north.test'), 'teacherCodes'), where('schoolId', '==', 'south'))));
  await assertFails(getDocs(collection(as('admin1', 'admin@north.test'), 'teacherCodes')));
  const s = await student('s1');
  await assertFails(getDocs(query(collection(s, 'teacherCodes'), where('schoolId', '==', 'north'))));
  await assertFails(getDoc(doc(anon(), `teacherCodes/${CODE}`)));
});

test('an admin can withdraw an unused code but not a used one', async () => {
  const admin = as('admin1', 'admin@north.test');
  await assertSucceeds(deleteDoc(doc(admin, `teacherCodes/${CODE_OLD}`)));
  await assertFails(deleteDoc(doc(admin, `teacherCodes/${CODE_USED}`)));
  await assertFails(deleteDoc(doc(as('admin2', 'admin@south.test'), `teacherCodes/${CODE}`)));
});

test('schools are visible only to their own members', async () => {
  await assertSucceeds(getDoc(doc(as('admin1', 'admin@north.test'), 'schools/north')));
  await assertFails(getDoc(doc(as('admin1', 'admin@north.test'), 'schools/south')));
  const s = await student('s1');
  await assertFails(getDoc(doc(s, 'schools/north')));
});

// ---- saved progress and answers ------------------------------------------------------------------------------------
test('each student reads and writes only their own progress, for real subjects', async () => {
  const db = await student('s1');
  const save = (d, path, extra = {}) => setDoc(doc(d, path), { json: '{"xp":10}', updatedAt: serverTimestamp(), ...extra });
  await assertSucceeds(save(db, 'users/s1/progress/physics'));
  await assertSucceeds(getDoc(doc(db, 'users/s1/progress/physics')));
  await assertSucceeds(save(db, 'users/s1/progress/gp'));
  await assertFails(save(db, 'users/s1/progress/astrology'));
  await assertFails(save(db, 'users/s1/progress/physics', { owner: 'x' }));
  await assertFails(save(db, 'users/s1/progress/physics', { json: { xp: 10 } }));
  const other = await student('s2');
  await assertFails(getDoc(doc(other, 'users/s1/progress/physics')));
  await assertFails(save(other, 'users/s1/progress/physics'));
  await assertFails(getDoc(doc(anon(), 'users/s1/progress/physics')));
});

test('answers can be logged only for yourself and never edited', async () => {
  const db = await student('s1');
  const a = { subject: 'physics', lesson: 'p1-motion', qid: 'p1-motion:c0.0', correct: true, at: serverTimestamp() };
  const ref = await assertSucceeds(addDoc(collection(db, 'users/s1/attempts'), a));
  await assertFails(updateDoc(ref, { correct: false }));
  await assertFails(addDoc(collection(db, 'users/s1/attempts'), { ...a, correct: 'yes' }));
  const other = await student('s2');
  await assertFails(addDoc(collection(other, 'users/s1/attempts'), a));
  await assertFails(getDocs(collection(other, 'users/s1/attempts')));
});
