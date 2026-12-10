// App side of photo / AI marking. Everything goes through the marking server (Cloud Functions); the app never
// holds an AI key and never writes a marking itself. Switched on per build with VITE_PHOTO_MARKING=1, so the live
// site shows no photo button until the server is deployed (it needs the Firebase Blaze plan).
import { cloudEnabled, getClient, getStatus } from '../lib/cloud.js';

const env = import.meta.env || {};
export const photoMarkingOn = cloudEnabled && env.VITE_PHOTO_MARKING === '1';
/** Typed-answer AI marking (English papers). On with VITE_AI_MARKING=1, or whenever photo marking is on. */
export const aiMarkingOn = cloudEnabled && (env.VITE_AI_MARKING === '1' || env.VITE_PHOTO_MARKING === '1');
const REGION = 'asia-south1';

let fnsPromise = null;
async function fns() {
  const c = await getClient();
  if (!c) throw new Error('Sign in to have your answers marked.');
  fnsPromise ||= import('firebase/functions').then((m) => {
    const f = m.getFunctions(c.app, REGION);
    if (env.VITE_FIREBASE_EMULATOR === '1') m.connectFunctionsEmulator(f, '127.0.0.1', 5001);
    return { m, f };
  });
  return fnsPromise;
}
const call = async (name, data) => {
  const { m, f } = await fns();
  try {
    return (await m.httpsCallable(f, name, { timeout: 180000 })(data)).data;
  } catch (e) {
    // The server's messages are written for students; anything else gets a plain fallback.
    const known = ['functions/invalid-argument', 'functions/resource-exhausted', 'functions/permission-denied', 'functions/failed-precondition', 'functions/unavailable', 'functions/unauthenticated'];
    throw new Error(known.includes(e.code) ? e.message : 'Could not reach the marking server. Check your connection and try again.');
  }
};

/** Mark one structured question. photos: base64 JPEGs (no data: prefix). work: { classroomId, assignmentId } or null. */
export const markAnswer = ({ questionId, photos = [], typed = {}, work = null }) =>
  call('markAnswer', { questionId, photos, typed, classroomId: work?.classroomId || null, assignmentId: work?.assignmentId || null });

export const reviewMarking = (classroomId, markingId, marks, note) => call('reviewMarking', { classroomId, markingId, marks, note });
export const answerPhotos = (uid, markingId, classroomId = null) => call('answerPhotos', { uid, markingId, classroomId });

/** "That's not what I wrote": the student flags one part for their teacher (or for a re-check). */
export async function disputePart(markingId, part, text) {
  const c = await getClient();
  const uid = getStatus().user?.id;
  if (!c || !uid) throw new Error('Sign in first.');
  const { F, db } = c;
  await F.updateDoc(F.doc(db, `users/${uid}/markings/${markingId}`), { dispute: { part, text: text.slice(0, 500), at: F.serverTimestamp() } });
}

/** Live list of a classroom's marked work, newest first, for its teacher. Returns an unsubscribe function. */
export async function watchClassMarkings(classroomId, onData, onError) {
  const c = await getClient();
  if (!c) return () => {};
  const { F, db } = c;
  const q = F.query(F.collection(db, `classrooms/${classroomId}/markings`), F.orderBy('createdAt', 'desc'), F.limit(100));
  return F.onSnapshot(q, (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))), onError);
}
