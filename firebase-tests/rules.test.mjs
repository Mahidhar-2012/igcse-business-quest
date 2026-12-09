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

// ---- Phase 2: classrooms, join codes, enrolment ---------------------------------------------------------------------
const teachers = () => env.withSecurityRulesDisabled(async (ctx) => {
  const db = ctx.firestore();
  await setDoc(doc(db, 'users/tphys'), { ...profileOf('teacher', 'Ms Ada North', 'ada@north.test', 'north', ['physics']) });
  await setDoc(doc(db, 'users/tchem'), { ...profileOf('teacher', 'Mr Ben North', 'ben@north.test', 'north', ['chemistry']) });
  await setDoc(doc(db, 'users/tsouth'), { ...profileOf('teacher', 'Ms Cy South', 'cy@south.test', 'south', ['physics']) });
});
const tphys = () => as('tphys', 'ada@north.test');
const tchem = () => as('tchem', 'ben@north.test');
const tsouth = () => as('tsouth', 'cy@south.test');
const ROOM = { name: 'Physics 10A', subject: 'physics', grade: '10', section: 'A', academicYear: '2026-27', schoolId: 'north', teacherId: 'tphys', teacherName: 'Ms Ada North', archived: false };

/** A classroom and its join code, written together as the app does. */
const createRoom = (db, cid, code, room = {}) => {
  const b = writeBatch(db);
  b.set(doc(db, `classrooms/${cid}`), { ...ROOM, joinCode: code, createdAt: serverTimestamp(), ...room });
  b.set(doc(db, `joinCodes/${code}`), { classroomId: cid, active: true });
  return b.commit();
};
/** A student joining: their membership plus their own enrolment record, in one write. */
const joinRoom = (db, sid, cid, code, { name = 'Sam', member = true, enrol = true } = {}) => {
  const b = writeBatch(db);
  if (member) b.set(doc(db, `classrooms/${cid}/members/${sid}`), { name, code, joinedAt: serverTimestamp() });
  if (enrol) b.set(doc(db, `users/${sid}/enrollments/${cid}`), { code, joinedAt: serverTimestamp() });
  return b.commit();
};

test('a teacher creates classrooms only for their own subject and school, with a well-formed code', async () => {
  await teachers();
  const t = tphys();
  await assertSucceeds(createRoom(t, 'r1', 'ABCD234'));
  await assertFails(createRoom(t, 'r2', 'ABCD235', { subject: 'chemistry' }));
  await assertFails(createRoom(t, 'r3', 'ABCD236', { schoolId: 'south' }));
  await assertFails(createRoom(t, 'r4', 'ABCD237', { teacherName: 'Someone Else' }));
  await assertFails(createRoom(t, 'r5', 'ABCD238', { teacherId: 'tchem' }));
  await assertFails(createRoom(t, 'r6', 'abc1234'));            // lower case / look-alike characters
  await assertFails(createRoom(t, 'r7', 'ABCD23'));             // too short
  await assertFails(createRoom(t, 'r8', 'ABCD239', { archived: true }));
  const s = await student('s1');
  await assertFails(createRoom(s, 'r9', 'ABCD23A', { teacherId: 's1', teacherName: 'Sam' }));
  await assertFails(createRoom(as('admin1', 'admin@north.test'), 'r10', 'ABCD23B', { teacherId: 'admin1', teacherName: 'Admin' }));
});

test('join codes are unique: no second classroom can take a code already in use', async () => {
  await teachers();
  await assertSucceeds(createRoom(tphys(), 'r1', 'ABCD234'));
  await assertFails(createRoom(tphys(), 'r2', 'ABCD234'));
  await assertFails(createRoom(tsouth(), 'r3', 'ABCD234', { schoolId: 'south', teacherId: 'tsouth', teacherName: 'Ms Cy South' }));
  // and a code cannot be repointed at another classroom
  await assertFails(updateDoc(doc(tchem(), 'joinCodes/ABCD234'), { classroomId: 'elsewhere' }));
});

test('a student joins with the right code, once, and then sees that classroom', async () => {
  await teachers();
  await assertSucceeds(createRoom(tphys(), 'r1', 'ABCD234'));
  await assertSucceeds(createRoom(tphys(), 'r2', 'WXYZ234'));
  const s = await student('s1');
  await assertFails(getDoc(doc(s, 'classrooms/r1')));                 // not joined yet
  await assertSucceeds(getDoc(doc(s, 'joinCodes/ABCD234')));          // looking the code up is allowed
  await assertFails(joinRoom(s, 's1', 'r1', 'WXYZ234'));              // another classroom's code
  await assertFails(joinRoom(s, 's1', 'r1', 'ZZZZ999'));              // a code that does not exist
  await assertFails(joinRoom(s, 's1', 'r1', 'ABCD234', { name: 'Not Me' }));
  await assertFails(joinRoom(s, 's1', 'r1', 'ABCD234', { enrol: false }));
  await assertFails(joinRoom(s, 's1', 'r1', 'ABCD234', { member: false }));
  await assertSucceeds(joinRoom(s, 's1', 'r1', 'ABCD234'));
  await assertSucceeds(getDoc(doc(s, 'classrooms/r1')));
  await assertFails(joinRoom(s, 's1', 'r1', 'ABCD234'));              // already a member
  await assertFails(getDoc(doc(s, 'classrooms/r2')));                 // still not in the other one
});

test('only students can join, and only as themselves', async () => {
  await teachers();
  await assertSucceeds(createRoom(tphys(), 'r1', 'ABCD234'));
  await student('s2');
  const s = await student('s1');
  await assertFails(joinRoom(s, 's2', 'r1', 'ABCD234'));              // enrolling someone else
  await assertFails(joinRoom(tchem(), 'tchem', 'r1', 'ABCD234', { name: 'Mr Ben North' }));
  await assertFails(joinRoom(as('admin1', 'admin@north.test'), 'admin1', 'r1', 'ABCD234', { name: 'Admin' }));
});

test('archived classrooms and switched-off codes cannot be joined', async () => {
  await teachers();
  const t = tphys();
  await assertSucceeds(createRoom(t, 'r1', 'ABCD234'));
  await assertSucceeds(createRoom(t, 'r2', 'WXYZ234'));
  await assertSucceeds(updateDoc(doc(t, 'classrooms/r1'), { archived: true }));
  await assertSucceeds(updateDoc(doc(t, 'joinCodes/WXYZ234'), { active: false }));
  const s = await student('s1');
  await assertFails(joinRoom(s, 's1', 'r1', 'ABCD234'));
  await assertFails(joinRoom(s, 's1', 'r2', 'WXYZ234'));
  await assertFails(updateDoc(doc(s, 'joinCodes/WXYZ234'), { active: true }));
});

test('rosters are visible to the classroom teacher only; a student sees just their own membership', async () => {
  await teachers();
  await assertSucceeds(createRoom(tphys(), 'r1', 'ABCD234'));
  const s1 = await student('s1');
  const s2 = await student('s2');
  await assertSucceeds(joinRoom(s1, 's1', 'r1', 'ABCD234'));
  await assertSucceeds(joinRoom(s2, 's2', 'r1', 'ABCD234'));
  await assertSucceeds(getDocs(collection(tphys(), 'classrooms/r1/members')));
  await assertFails(getDocs(collection(tchem(), 'classrooms/r1/members')));
  await assertFails(getDoc(doc(tchem(), 'classrooms/r1')));
  await assertFails(getDocs(collection(s1, 'classrooms/r1/members')));
  await assertSucceeds(getDoc(doc(s1, 'classrooms/r1/members/s1')));
  await assertFails(getDoc(doc(s1, 'classrooms/r1/members/s2')));
  await assertFails(getDocs(collection(s1, 'users/s2/enrollments')));
});

test('teachers list only their own classrooms; nobody lists join codes', async () => {
  await teachers();
  await assertSucceeds(createRoom(tphys(), 'r1', 'ABCD234'));
  await assertSucceeds(getDocs(query(collection(tphys(), 'classrooms'), where('teacherId', '==', 'tphys'))));
  await assertFails(getDocs(query(collection(tchem(), 'classrooms'), where('teacherId', '==', 'tphys'))));
  await assertFails(getDocs(collection(tphys(), 'classrooms')));
  await assertFails(getDocs(collection(tphys(), 'joinCodes')));
  const s = await student('s1');
  await assertFails(getDocs(collection(s, 'classrooms')));
});

test('a student can leave, the teacher can remove a student, and nobody else can', async () => {
  await teachers();
  await assertSucceeds(createRoom(tphys(), 'r1', 'ABCD234'));
  const s1 = await student('s1');
  const s2 = await student('s2');
  const s3 = await student('s3');
  await assertSucceeds(joinRoom(s1, 's1', 'r1', 'ABCD234'));
  await assertSucceeds(joinRoom(s2, 's2', 'r1', 'ABCD234'));
  await assertSucceeds(joinRoom(s3, 's3', 'r1', 'ABCD234'));
  await assertFails(deleteDoc(doc(s2, 'classrooms/r1/members/s1')));   // a classmate
  await assertFails(deleteDoc(doc(tchem(), 'classrooms/r1/members/s1'))); // another teacher
  await assertFails(deleteDoc(doc(tchem(), 'users/s1/enrollments/r1')));
  const leave = writeBatch(s1);
  leave.delete(doc(s1, 'classrooms/r1/members/s1'));
  leave.delete(doc(s1, 'users/s1/enrollments/r1'));
  await assertSucceeds(leave.commit());
  const t = tphys();
  const remove = writeBatch(t);
  remove.delete(doc(t, 'classrooms/r1/members/s2'));
  remove.delete(doc(t, 'users/s2/enrollments/r1'));
  await assertSucceeds(remove.commit());
  await assertFails(getDoc(doc(s2, 'classrooms/r1')));                  // removed students lose access
  await assertSucceeds(getDoc(doc(s3, 'classrooms/r1')));
});

test('a teacher edits or archives only their own classroom, and never its subject, owner or code', async () => {
  await teachers();
  const t = tphys();
  await assertSucceeds(createRoom(t, 'r1', 'ABCD234'));
  await assertSucceeds(updateDoc(doc(t, 'classrooms/r1'), { name: 'Physics 10A (2026)', section: 'B' }));
  await assertFails(updateDoc(doc(t, 'classrooms/r1'), { subject: 'chemistry' }));
  await assertFails(updateDoc(doc(t, 'classrooms/r1'), { teacherId: 'tchem' }));
  await assertFails(updateDoc(doc(t, 'classrooms/r1'), { joinCode: 'WXYZ234' }));
  await assertFails(updateDoc(doc(tchem(), 'classrooms/r1'), { name: 'Hijacked' }));
  await assertFails(updateDoc(doc(tchem(), 'joinCodes/ABCD234'), { active: false }));
  const s = await student('s1');
  await assertSucceeds(joinRoom(s, 's1', 'r1', 'ABCD234'));
  await assertFails(updateDoc(doc(s, 'classrooms/r1'), { name: 'Hijacked' }));
});

// ---- Phase 3: students share their progress with the classroom's teacher --------------------------------------------
const share = (db, cid, sid, extra = {}) => updateDoc(doc(db, `classrooms/${cid}/members/${sid}`), {
  progress: '{"xp":40}', activity: [{ t: 1, k: 'lesson', title: 'Motion', stars: 2 }], activeAt: serverTimestamp(), ...extra,
});

test('a student shares their progress on their own membership, and only the classroom teacher can read it', async () => {
  await teachers();
  await assertSucceeds(createRoom(tphys(), 'r1', 'ABCD234'));
  const s1 = await student('s1');
  const s2 = await student('s2');
  await assertSucceeds(joinRoom(s1, 's1', 'r1', 'ABCD234'));
  await assertSucceeds(joinRoom(s2, 's2', 'r1', 'ABCD234'));
  await assertSucceeds(share(s1, 'r1', 's1'));
  await assertSucceeds(share(s1, 'r1', 's1', { progress: '{"xp":55}' }));           // and update it again later
  const seen = (await assertSucceeds(getDoc(doc(tphys(), 'classrooms/r1/members/s1')))).data();
  if (seen.progress !== '{"xp":55}' || !seen.activeAt) throw new Error('teacher did not see the shared progress');
  await assertFails(getDoc(doc(s2, 'classrooms/r1/members/s1')));                  // a classmate
  await assertFails(getDoc(doc(tchem(), 'classrooms/r1/members/s1')));             // another teacher
});

test('sharing cannot change anything else, write for someone else, or be done by the teacher', async () => {
  await teachers();
  await assertSucceeds(createRoom(tphys(), 'r1', 'ABCD234'));
  const s1 = await student('s1');
  const s2 = await student('s2');
  await assertSucceeds(joinRoom(s1, 's1', 'r1', 'ABCD234'));
  await assertSucceeds(joinRoom(s2, 's2', 'r1', 'ABCD234'));
  await assertFails(share(s1, 'r1', 's1', { name: 'Someone Else' }));
  await assertFails(share(s1, 'r1', 's1', { code: 'WXYZ234' }));
  await assertFails(share(s1, 'r1', 's1', { activeAt: Timestamp.fromMillis(Date.now() + 86400000) })); // a faked time
  await assertFails(share(s1, 'r1', 's1', { progress: { xp: 40 } }));              // must be text
  await assertFails(share(s1, 'r1', 's1', { activity: Array.from({ length: 21 }, (_, t) => ({ t })) }));
  await assertFails(share(s2, 'r1', 's1'));                                         // a classmate writing for s1
  await assertFails(share(tphys(), 'r1', 's1'));                                    // the teacher writing for s1
});

test('a removed student can no longer share into the classroom', async () => {
  await teachers();
  await assertSucceeds(createRoom(tphys(), 'r1', 'ABCD234'));
  const s1 = await student('s1');
  await assertSucceeds(joinRoom(s1, 's1', 'r1', 'ABCD234'));
  const t = tphys();
  const b = writeBatch(t);
  b.delete(doc(t, 'classrooms/r1/members/s1'));
  b.delete(doc(t, 'users/s1/enrollments/r1'));
  await assertSucceeds(b.commit());
  await assertFails(share(s1, 'r1', 's1'));
});

// ---- Phase 4: assignments ------------------------------------------------------------------------------------------
const WORK = { title: 'Motion homework', note: 'Finish before Friday', due: '2026-12-12', items: [{ k: 'lesson', id: 'p1-motion', title: 'Motion' }] };
const setWork = (db, cid, aid, extra = {}) => setDoc(doc(db, `classrooms/${cid}/assignments/${aid}`), { ...WORK, createdAt: serverTimestamp(), ...extra });

test('only the classroom teacher sets work, and only well-formed work', async () => {
  await teachers();
  await assertSucceeds(createRoom(tphys(), 'r1', 'ABCD234'));
  const s1 = await student('s1');
  await assertSucceeds(joinRoom(s1, 's1', 'r1', 'ABCD234'));
  await assertFails(setWork(s1, 'r1', 'a1'));                                       // a student
  await assertFails(setWork(tchem(), 'r1', 'a1'));                                  // another teacher
  await assertFails(setWork(tphys(), 'r1', 'a1', { items: [] }));                   // nothing to do
  await assertFails(setWork(tphys(), 'r1', 'a1', { items: Array.from({ length: 31 }, (_, i) => ({ k: 'lesson', id: `x${i}` })) }));
  await assertFails(setWork(tphys(), 'r1', 'a1', { due: 'next Friday' }));
  await assertFails(setWork(tphys(), 'r1', 'a1', { title: 'x' }));
  await assertFails(setWork(tphys(), 'r1', 'a1', { marks: 10 }));                   // unknown field
  await assertFails(setWork(tphys(), 'r1', 'a1', { createdAt: Timestamp.fromMillis(0) })); // faked time
  await assertSucceeds(setWork(tphys(), 'r1', 'a1'));
});

test('students in the classroom read its work; outsiders cannot; only the teacher edits or deletes it', async () => {
  await teachers();
  await assertSucceeds(createRoom(tphys(), 'r1', 'ABCD234'));
  const s1 = await student('s1');
  const s2 = await student('s2');
  await assertSucceeds(joinRoom(s1, 's1', 'r1', 'ABCD234'));
  await assertSucceeds(setWork(tphys(), 'r1', 'a1'));
  await assertSucceeds(getDoc(doc(s1, 'classrooms/r1/assignments/a1')));
  await assertSucceeds(getDocs(collection(s1, 'classrooms/r1/assignments')));
  await assertFails(getDoc(doc(s2, 'classrooms/r1/assignments/a1')));             // not in the class
  await assertFails(getDoc(doc(tchem(), 'classrooms/r1/assignments/a1')));         // another teacher
  await assertFails(updateDoc(doc(s1, 'classrooms/r1/assignments/a1'), { due: '2027-01-01' }));
  await assertFails(deleteDoc(doc(s1, 'classrooms/r1/assignments/a1')));
  await assertSucceeds(updateDoc(doc(tphys(), 'classrooms/r1/assignments/a1'), { due: '2026-12-19' }));
  await assertFails(updateDoc(doc(tphys(), 'classrooms/r1/assignments/a1'), { createdAt: serverTimestamp() }));
  await assertSucceeds(deleteDoc(doc(tphys(), 'classrooms/r1/assignments/a1')));
});

test('no new work can be set in an archived classroom', async () => {
  await teachers();
  await assertSucceeds(createRoom(tphys(), 'r1', 'ABCD234', { archived: false }));
  await env.withSecurityRulesDisabled((ctx) => updateDoc(doc(ctx.firestore(), 'classrooms/r1'), { archived: true }));
  await assertFails(setWork(tphys(), 'r1', 'a1'));
});

// ---- photo and AI marking -------------------------------------------------------------------------------------
const MARKING = { uid: 's1', questionId: 'p1s-cyclist', subject: 'physics', status: 'marked', result: { got: 4, total: 8 } };
const seedMarking = () => env.withSecurityRulesDisabled(async (ctx) => {
  const db = ctx.firestore();
  await setDoc(doc(db, 'classrooms/r1'), { ...ROOM, joinCode: 'ABCD234', createdAt: Timestamp.now() });
  await setDoc(doc(db, 'users/s1/markings/m1'), MARKING);
  await setDoc(doc(db, 'classrooms/r1/markings/m1'), { ...MARKING, classroomId: 'r1' });
  await setDoc(doc(db, 'markUsage/s1_2026-12-08'), { count: 3 });
});

test('markings are written only by the server; a student reads their own and the teacher reads the classroom copy', async () => {
  await teachers();
  await seedMarking();
  await assertSucceeds(getDoc(doc(as('s1'), 'users/s1/markings/m1')));
  await assertFails(getDoc(doc(as('s2'), 'users/s1/markings/m1')));
  await assertFails(getDoc(doc(tphys(), 'users/s1/markings/m1')), 'the teacher reads the classroom copy, not the private one');
  await assertSucceeds(getDoc(doc(tphys(), 'classrooms/r1/markings/m1')));
  await assertSucceeds(getDoc(doc(as('s1'), 'classrooms/r1/markings/m1')));
  await assertFails(getDoc(doc(as('s2'), 'classrooms/r1/markings/m1')));
  await assertFails(getDoc(doc(tsouth(), 'classrooms/r1/markings/m1')));
  await assertFails(setDoc(doc(as('s1'), 'users/s1/markings/m2'), MARKING), 'nobody creates a marking from the app');
  await assertFails(setDoc(doc(tphys(), 'classrooms/r1/markings/m2'), MARKING));
  await assertFails(updateDoc(doc(tphys(), 'classrooms/r1/markings/m1'), { status: 'approved' }), 'approval goes through the server');
  await assertFails(getDoc(doc(as('s1'), 'markUsage/s1_2026-12-08')), 'the daily cap is invisible and untouchable');
  await assertFails(setDoc(doc(as('s1'), 'markUsage/s1_2026-12-08'), { count: 0 }));
});

test('a student can only flag a part as misread, and cannot change their marks', async () => {
  await teachers();
  await seedMarking();
  const s1 = as('s1');
  const ref = doc(s1, 'users/s1/markings/m1');
  await assertSucceeds(updateDoc(ref, { dispute: { part: '(b)', text: 'I wrote 130 m, not 13 m', at: serverTimestamp() } }));
  await assertFails(updateDoc(ref, { 'result.got': 8 }));
  await assertFails(updateDoc(ref, { status: 'approved' }));
  await assertFails(updateDoc(ref, { dispute: { part: '(b)', text: 'x'.repeat(501), at: serverTimestamp() } }));
  await assertFails(updateDoc(ref, { dispute: { part: '(b)', text: 'ok', at: serverTimestamp(), got: 3 } }));
  await assertFails(updateDoc(doc(as('s2'), 'users/s1/markings/m1'), { dispute: { part: '(a)', text: 'no', at: serverTimestamp() } }));
  await assertFails(deleteDoc(ref));
});
