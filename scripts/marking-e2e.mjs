// End-to-end check of the marking server on the local emulators, with the stand-in marker (no AI, no cost).
// Run:  firebase emulators:exec --only auth,firestore,functions,storage --project demo-igcse-quest "node scripts/marking-e2e.mjs"
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, createUserWithEmailAndPassword } from 'firebase/auth';
import { getFunctions, connectFunctionsEmulator, httpsCallable } from 'firebase/functions';
import { getFirestore, connectFirestoreEmulator, doc, getDoc } from 'firebase/firestore';

const PROJECT = 'demo-igcse-quest';
process.env.GCLOUD_PROJECT = PROJECT;
const req = createRequire(new URL('../functions/package.json', import.meta.url));
const admin = req('firebase-admin/app');
const { getFirestore: adminDb, Timestamp } = req('firebase-admin/firestore');
const { getStorage } = req('firebase-admin/storage');
admin.initializeApp({ projectId: PROJECT, storageBucket: `${PROJECT}.appspot.com` });
const adb = adminDb();

/** A signed-in client as a fresh test user (emulator only). */
async function client(name) {
  const app = initializeApp({ apiKey: 'demo-key', projectId: PROJECT, authDomain: `${PROJECT}.firebaseapp.com`, storageBucket: `${PROJECT}.appspot.com` }, name);
  const auth = getAuth(app);
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  const cred = await createUserWithEmailAndPassword(auth, `${name}.${Date.now()}@example.com`, `T3st-${Math.random().toString(36).slice(2)}!`);
  const fns = getFunctions(app, 'asia-south1');
  connectFunctionsEmulator(fns, '127.0.0.1', 5001);
  const db = getFirestore(app);
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
  return { uid: cred.user.uid, call: (fn, data) => httpsCallable(fns, fn)(data).then((r) => r.data), db };
}
const code = async (p) => { try { await p; return 'ok'; } catch (e) { return e.code; } };
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(200, 7), Buffer.from([0xff, 0xd9])]).toString('base64');

const stu = await client('riya');
const other = await client('kabir');
const teacher = await client('rao');
const stranger = await client('das');

// 1. Practice, typed: the stand-in marks it and the server scores it.
const typed = { '(a)': 'a = 9.0/6.0 = 1.5 m/s²', '(b)': '27 + 90 + 13.5 = 130.5 m', '(d)': 'the gradient of the last section is steeper' };
let r = await stu.call('markAnswer', { questionId: 'p1s-cyclist', typed });
assert.equal(r.status, 'marked');
assert.deepEqual(r.result.parts.map((p) => p.got), [2, 3, 0, 1]);
assert.equal(r.result.got, 6);
assert.equal(r.marker, 'stand-in');
const own = (await getDoc(doc(stu.db, `users/${stu.uid}/markings/${r.id}`))).data();
assert.equal(own.result.got, 6, 'the student can read their own marking');
assert.equal(await code(getDoc(doc(other.db, `users/${stu.uid}/markings/${r.id}`))), 'permission-denied');
console.log('ok 1 typed practice marking');

// 2. Bad input is refused before any AI call.
assert.equal(await code(stu.call('markAnswer', { questionId: 'nope', typed })), 'functions/invalid-argument');
assert.equal(await code(stu.call('markAnswer', { questionId: 'p1s-cyclist', typed: {} })), 'functions/invalid-argument');
assert.equal(await code(stu.call('markAnswer', { questionId: 'p1s-cyclist', photos: ['aGVsbG8='] })), 'functions/invalid-argument', 'not a JPEG');
assert.equal(await code(stu.call('markAnswer', { questionId: 'p1s-cyclist', typed: { '(z)': 'x' } })), 'functions/invalid-argument');
console.log('ok 2 bad input refused');

// 3. A photo is stored, flagged for checking (the stand-in cannot read it), viewable by its owner only.
r = await stu.call('markAnswer', { questionId: 'p1s-stone', photos: [JPEG, JPEG] });
assert.equal(r.status, 'check-this');
const photoId = r.id;
const pics = await stu.call('answerPhotos', { uid: stu.uid, markingId: photoId });
assert.equal(pics.photos.length, 2);
assert.equal(pics.photos[0], JPEG);
assert.equal(await code(other.call('answerPhotos', { uid: stu.uid, markingId: photoId })), 'functions/permission-denied');
console.log('ok 3 photos stored and private');

// 4. Assignment work: needs membership, goes to the teacher, and only the teacher can approve or change marks.
await adb.doc(`users/${teacher.uid}`).set({ role: 'teacher', name: 'Ms Rao' });
await adb.doc('classrooms/roomA').set({ name: 'Physics 10A', subject: 'physics', teacherId: teacher.uid, archived: false });
await adb.doc('classrooms/roomA/assignments/w1').set({ title: 'Motion', note: '', due: '2026-12-20', items: [{ k: 'paper', id: 'p1-sq' }], createdAt: Timestamp.now() });
await adb.doc('classrooms/roomA/assignments/w2').set({ title: 'Other', note: '', due: '2026-12-20', items: [{ k: 'lesson', id: 'p1-motion' }], createdAt: Timestamp.now() });
const work = { questionId: 'p1s-cyclist', typed, classroomId: 'roomA', assignmentId: 'w1' };
assert.equal(await code(stu.call('markAnswer', work)), 'functions/permission-denied', 'not a member yet');
await adb.doc(`classrooms/roomA/members/${stu.uid}`).set({ name: 'Riya', code: 'PHYSAAA', joinedAt: Timestamp.now() });
assert.equal(await code(stu.call('markAnswer', { ...work, assignmentId: 'w2' })), 'functions/failed-precondition');
r = await stu.call('markAnswer', work);
assert.equal(r.status, 'awaiting-teacher');
const copy = (await getDoc(doc(teacher.db, `classrooms/roomA/markings/${r.id}`))).data();
assert.equal(copy.studentName, 'Riya');
assert.equal(copy.result.got, 6);
assert.equal(await code(stu.call('reviewMarking', { classroomId: 'roomA', markingId: r.id, marks: { '(c)': 2 } })), 'functions/permission-denied');
assert.equal(await code(stranger.call('reviewMarking', { classroomId: 'roomA', markingId: r.id })), 'functions/permission-denied');
assert.equal(await code(teacher.call('reviewMarking', { classroomId: 'roomA', markingId: r.id, marks: { '(c)': 3 } })), 'functions/invalid-argument', 'above the part total');
let rev = await teacher.call('reviewMarking', { classroomId: 'roomA', markingId: r.id, marks: { '(c)': 2 }, note: 'Good, (c) earns ecf.' });
assert.deepEqual(rev, { status: 'teacher-changed', got: 8, pct: 100 });
const after = (await getDoc(doc(stu.db, `users/${stu.uid}/markings/${r.id}`))).data();
assert.equal(after.status, 'teacher-changed');
assert.equal(after.review.got, 8);
assert.equal(after.result.got, 6, 'the AI result is kept beside the review');
const { updateDoc, serverTimestamp } = await import('firebase/firestore');
await updateDoc(doc(stu.db, `users/${stu.uid}/markings/${r.id}`), { dispute: { part: '(b)', text: 'I wrote 130.5 m', at: serverTimestamp() } });
let mirrored = null;
for (let i = 0; i < 40 && !mirrored; i += 1) {
  await new Promise((ok) => setTimeout(ok, 250));
  mirrored = (await getDoc(doc(teacher.db, `classrooms/roomA/markings/${r.id}`))).data().dispute;
}
assert.equal(mirrored?.text, 'I wrote 130.5 m', 'the flag reaches the teacher');
console.log('ok 4 assignment marking, teacher review and misread flag');

// 5. The daily cap (4 on the emulator): three used so far, one more allowed, then refused. Failures do not count.
r = await stu.call('markAnswer', { questionId: 'p1s-ball', typed: { '(a)': '3.5 J' } });
assert.equal(await code(stu.call('markAnswer', { questionId: 'p1s-ball', typed: { '(a)': '3.5 J' } })), 'functions/resource-exhausted');
assert.equal((await other.call('markAnswer', { questionId: 'p1s-ball', typed: { '(a)': '3.5 J' } })).result.parts[0].got, 2, 'the cap is per student');
console.log('ok 5 daily cap');

// 6. Expired photos are deleted; the marks stay.
await adb.doc(`photoExpiry/${photoId}`).update({ keepUntil: Timestamp.fromMillis(Date.now() - 1000) });
process.env.FIREBASE_CONFIG = JSON.stringify({ projectId: PROJECT, storageBucket: `${PROJECT}.appspot.com` });
const { purgeExpiredPhotos } = await import('../functions/index.js');
assert.equal(await purgeExpiredPhotos(), 1);
const gone = (await adb.doc(`users/${stu.uid}/markings/${photoId}`).get()).data();
assert.deepEqual(gone.photos, []);
assert.equal(gone.result.total, 6);
const [files] = await getStorage().bucket().getFiles({ prefix: `answers/${stu.uid}/${photoId}/` });
assert.equal(files.length, 0);
assert.equal((await stu.call('answerPhotos', { uid: stu.uid, markingId: photoId })).deleted, true);
console.log('ok 6 photo clean-up');
console.log('ALL MARKING E2E CHECKS PASSED');
process.exit(0);
