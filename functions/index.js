// IGCSE Quest marking server (Cloud Functions, 2nd gen). Needs the Firebase Blaze plan to deploy.
//
//   markAnswer     a student sends photos (up to 3) and/or typed answers for one structured question; the AI says
//                  which mark-scheme lines are earned, the server scores it and saves the result
//   reviewMarking  the classroom's teacher approves or changes the marks (assignment marks count only after this)
//   answerPhotos   the student, or their classroom's teacher, views the photos of a marking
//   purgePhotos    nightly: deletes photos past their keep-until date (the marks and feedback stay)
//   mirrorDispute  copies a student's "that's not what I wrote" flag to the teacher's copy
//
// The AI key lives only here, as a Cloud secret (ANTHROPIC_API_KEY). Without it, or with MARKER=stand-in, a simple
// stand-in marks typed answers so the whole flow can be tested on the emulator without paying for AI.
import { initializeApp, getApps } from 'firebase-admin/app';
import { getFirestore, FieldValue, Timestamp } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { onDocumentUpdated } from 'firebase-functions/v2/firestore';
import { defineSecret, defineString, defineInt } from 'firebase-functions/params';
import { readFileSync } from 'node:fs';
import { applyResult, standInMarker, MARKER_VERSION } from './shared/aiMarking.js';
import { markWithClaude } from './claude.js';

if (!getApps().length) initializeApp();
const db = getFirestore();

const ANTHROPIC_API_KEY = defineSecret('ANTHROPIC_API_KEY');
const MARKER = defineString('MARKER', { default: 'claude', description: 'claude, or stand-in for testing without AI' });
const MARKING_MODEL = defineString('MARKING_MODEL', { default: 'claude-opus-5-5' });
const DAILY_CAP = defineInt('DAILY_CAP', { default: 15, description: 'AI markings per student per day' });
const KEEP_PHOTOS_DAYS = defineInt('KEEP_PHOTOS_DAYS', { default: 120, description: 'days before answer photos are deleted' });

const REGION = 'asia-south1';
const BANK = JSON.parse(readFileSync(new URL('./shared/questions.json', import.meta.url), 'utf8'));
const MAX_PHOTOS = 3;
const MAX_PHOTO_BYTES = 1_500_000;
const MAX_TYPED = 3000;
const MAX_TYPED_TOTAL = 9000;

/** Today's date in India, YYYY-MM-DD: the daily cap resets at midnight IST. */
const indiaDay = (d = new Date()) => new Date(d.getTime() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);

function checkInput(data) {
  const { questionId, photos = [], typed = {}, classroomId = null, assignmentId = null } = data || {};
  const question = BANK[questionId];
  if (!question) throw new HttpsError('invalid-argument', 'Unknown question.');
  if (!Array.isArray(photos) || photos.length > MAX_PHOTOS) throw new HttpsError('invalid-argument', `Up to ${MAX_PHOTOS} photos.`);
  const images = photos.map((p) => {
    if (typeof p !== 'string' || !/^[A-Za-z0-9+/=]+$/.test(p)) throw new HttpsError('invalid-argument', 'Photos must be JPEG images.');
    const buf = Buffer.from(p, 'base64');
    if (buf.length > MAX_PHOTO_BYTES || buf[0] !== 0xff || buf[1] !== 0xd8) throw new HttpsError('invalid-argument', 'Photos must be JPEG images under 1.5 MB.');
    return buf;
  });
  if (typeof typed !== 'object' || Array.isArray(typed)) throw new HttpsError('invalid-argument', 'Bad typed answers.');
  const labels = new Set(question.parts.map((p) => p.label));
  const cleanTyped = {};
  for (const [k, v] of Object.entries(typed)) {
    if (!labels.has(k) || typeof v !== 'string') throw new HttpsError('invalid-argument', 'Bad typed answers.');
    if (v.trim()) cleanTyped[k] = v.slice(0, MAX_TYPED);
  }
  if (Object.values(cleanTyped).reduce((n, v) => n + v.length, 0) > MAX_TYPED_TOTAL) throw new HttpsError('invalid-argument', 'That answer is too long.');
  if (!images.length && !Object.keys(cleanTyped).length) throw new HttpsError('invalid-argument', 'Add a photo or type an answer first.');
  if (!!classroomId !== !!assignmentId || (classroomId && (typeof classroomId !== 'string' || typeof assignmentId !== 'string'))) {
    throw new HttpsError('invalid-argument', 'Bad assignment.');
  }
  return { question, images, typed: cleanTyped, classroomId, assignmentId };
}

/** Work for a classroom: the student must be a member and the assignment must include this question's set. */
async function checkAssignment(uid, question, classroomId, assignmentId) {
  if (!classroomId) return null;
  const room = db.doc(`classrooms/${classroomId}`);
  const [member, work] = await Promise.all([room.collection('members').doc(uid).get(), room.collection('assignments').doc(assignmentId).get()]);
  if (!member.exists) throw new HttpsError('permission-denied', 'You are not in this classroom.');
  if (!work.exists || !(work.data().items || []).some((it) => it.id === question.setId || it.id === question.id)) {
    throw new HttpsError('failed-precondition', 'This question is not part of that assignment.');
  }
  return { classroomId, assignmentId, teacherId: (await room.get()).data()?.teacherId || null };
}

/** Counts one marking against today's cap, atomically. Returns a function that gives it back if marking fails. */
async function takeFromCap(uid) {
  const ref = db.doc(`markUsage/${uid}_${indiaDay()}`);
  const cap = DAILY_CAP.value();
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const count = snap.exists ? snap.data().count : 0;
    if (count >= cap) throw new HttpsError('resource-exhausted', `You have used today's ${cap} markings. More tomorrow, or mark it yourself with the mark scheme.`);
    tx.set(ref, { count: count + 1, uid, day: indiaDay(), updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  });
  return () => ref.update({ count: FieldValue.increment(-1) }).catch(() => {});
}

export const markAnswer = onCall({ region: REGION, secrets: [ANTHROPIC_API_KEY], memory: '512MiB', timeoutSeconds: 180 }, async (req) => {
  if (!req.auth) throw new HttpsError('unauthenticated', 'Sign in to have your answers marked.');
  const uid = req.auth.uid;
  const { question, images, typed, classroomId, assignmentId } = checkInput(req.data);
  const forClass = await checkAssignment(uid, question, classroomId, assignmentId);
  const giveBack = await takeFromCap(uid);

  const useStandIn = MARKER.value() === 'stand-in' || !ANTHROPIC_API_KEY.value();
  let ai;
  let marker;
  try {
    if (useStandIn) {
      ai = standInMarker(question, typed, images.length);
      marker = { kind: 'stand-in', version: MARKER_VERSION };
    } else {
      const model = MARKING_MODEL.value();
      const out = await markWithClaude({ apiKey: ANTHROPIC_API_KEY.value(), model, question, typed, images });
      ai = out.result;
      marker = { kind: 'claude', model, version: MARKER_VERSION, usage: out.usage };
    }
  } catch (e) {
    giveBack();
    console.error('marking failed', e);
    throw new HttpsError('unavailable', 'Marking is not available right now. Your daily count was not used. Try again in a minute.');
  }

  const result = applyResult(question, ai);
  const ref = db.collection(`users/${uid}/markings`).doc();
  const paths = [];
  if (images.length) {
    const bucket = getStorage().bucket();
    await Promise.all(images.map((buf, n) => {
      const path = `answers/${uid}/${ref.id}/${n + 1}.jpg`;
      paths.push(path);
      return bucket.file(path).save(buf, { contentType: 'image/jpeg', resumable: false });
    }));
  }
  const status = forClass ? 'awaiting-teacher' : result.needsReview ? 'check-this' : 'marked';
  const doc = {
    uid,
    questionId: question.id,
    setId: question.setId,
    subject: question.subject,
    title: question.title,
    source: images.length ? 'photo' : 'typed',
    typed,
    photos: paths,
    result,
    status,
    classroomId: forClass?.classroomId || null,
    assignmentId: forClass?.assignmentId || null,
    marker,
    createdAt: FieldValue.serverTimestamp(),
    keepPhotosUntil: paths.length ? Timestamp.fromMillis(Date.now() + KEEP_PHOTOS_DAYS.value() * 86400000) : null,
  };
  const batch = db.batch();
  batch.set(ref, doc);
  if (paths.length) batch.set(db.doc(`photoExpiry/${ref.id}`), { uid, classroomId: doc.classroomId, keepUntil: doc.keepPhotosUntil });
  if (forClass) {
    const name = (await db.doc(`classrooms/${forClass.classroomId}/members/${uid}`).get()).data()?.name || '';
    batch.set(db.doc(`classrooms/${forClass.classroomId}/markings/${ref.id}`), { ...doc, studentName: name });
  }
  await batch.commit();
  return { id: ref.id, status, result, marker: marker.kind };
});

/** The classroom's teacher approves the AI's marks, or changes any part's mark (never above that part's marks). */
export const reviewMarking = onCall({ region: REGION }, async (req) => {
  if (!req.auth) throw new HttpsError('unauthenticated', 'Sign in first.');
  const { classroomId, markingId, marks = {}, note = '' } = req.data || {};
  if (typeof classroomId !== 'string' || typeof markingId !== 'string') throw new HttpsError('invalid-argument', 'Bad request.');
  const room = await db.doc(`classrooms/${classroomId}`).get();
  if (!room.exists || room.data().teacherId !== req.auth.uid) throw new HttpsError('permission-denied', 'Only this classroom\'s teacher can review its work.');
  const classRef = db.doc(`classrooms/${classroomId}/markings/${markingId}`);
  const snap = await classRef.get();
  if (!snap.exists) throw new HttpsError('not-found', 'Marking not found.');
  const m = snap.data();
  const parts = m.result.parts.map((p) => {
    const v = marks[p.label];
    if (v === undefined) return { label: p.label, got: p.got };
    if (!Number.isInteger(v) || v < 0 || v > p.marks) throw new HttpsError('invalid-argument', `Marks for ${p.label} must be 0 to ${p.marks}.`);
    return { label: p.label, got: v };
  });
  const got = parts.reduce((n, p) => n + p.got, 0);
  const changed = parts.some((p, i) => p.got !== m.result.parts[i].got);
  const review = {
    by: req.auth.uid,
    at: FieldValue.serverTimestamp(),
    parts,
    got,
    pct: Math.round((got / m.result.total) * 100),
    changed,
    note: String(note).slice(0, 500),
  };
  const update = { review, status: changed ? 'teacher-changed' : 'approved' };
  const batch = db.batch();
  batch.update(classRef, update);
  batch.update(db.doc(`users/${m.uid}/markings/${markingId}`), update);
  await batch.commit();
  return { status: update.status, got, pct: review.pct };
});

/** Photos of one marking, as base64 JPEGs, for the student who sent them or the classroom's teacher. */
export const answerPhotos = onCall({ region: REGION }, async (req) => {
  if (!req.auth) throw new HttpsError('unauthenticated', 'Sign in first.');
  const { uid: owner, markingId, classroomId = null } = req.data || {};
  if (typeof owner !== 'string' || typeof markingId !== 'string') throw new HttpsError('invalid-argument', 'Bad request.');
  let ok = req.auth.uid === owner;
  if (!ok && typeof classroomId === 'string') {
    const [room, copy] = await Promise.all([db.doc(`classrooms/${classroomId}`).get(), db.doc(`classrooms/${classroomId}/markings/${markingId}`).get()]);
    ok = room.exists && room.data().teacherId === req.auth.uid && copy.exists && copy.data().uid === owner;
  }
  if (!ok) throw new HttpsError('permission-denied', 'You cannot see these photos.');
  const snap = await db.doc(`users/${owner}/markings/${markingId}`).get();
  if (!snap.exists) throw new HttpsError('not-found', 'Marking not found.');
  const bucket = getStorage().bucket();
  const photos = await Promise.all((snap.data().photos || []).map(async (p) => (await bucket.file(p).download())[0].toString('base64')));
  return { photos, deleted: !photos.length && snap.data().source === 'photo' };
});

/** Nightly: delete photos past their keep-until date. The marks, feedback and what was read are kept. */
export const purgePhotos = onSchedule({ region: REGION, schedule: 'every day 03:00', timeZone: 'Asia/Kolkata' }, async () => {
  await purgeExpiredPhotos();
});

export async function purgeExpiredPhotos(now = Timestamp.now()) {
  const bucket = getStorage().bucket();
  const due = await db.collection('photoExpiry').where('keepUntil', '<=', now).limit(400).get();
  for (const d of due.docs) {
    const { uid, classroomId } = d.data();
    const own = db.doc(`users/${uid}/markings/${d.id}`);
    const m = (await own.get()).data();
    await Promise.all((m?.photos || []).map((p) => bucket.file(p).delete({ ignoreNotFound: true })));
    const clear = { photos: [], keepPhotosUntil: null, photosDeletedAt: FieldValue.serverTimestamp() };
    const batch = db.batch();
    if (m) batch.update(own, clear);
    if (classroomId) batch.set(db.doc(`classrooms/${classroomId}/markings/${d.id}`), clear, { merge: true });
    batch.delete(d.ref);
    await batch.commit();
  }
  return due.size;
}

/** A student flagged a part as misread on their own copy: show it on the teacher's copy too. */
export const mirrorDispute = onDocumentUpdated({ region: REGION, document: 'users/{uid}/markings/{mid}' }, async (event) => {
  const before = event.data.before.data();
  const after = event.data.after.data();
  if (!after?.classroomId || !after.dispute || JSON.stringify(before?.dispute) === JSON.stringify(after.dispute)) return;
  await db.doc(`classrooms/${after.classroomId}/markings/${event.params.mid}`).set({ dispute: after.dispute }, { merge: true });
});
