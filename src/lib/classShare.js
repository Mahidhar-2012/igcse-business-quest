// Phase 3: a signed-in student's progress is shared with the teachers of the classrooms they have joined.
//
// After each save, the student's saved progress for a subject is copied onto their own membership in every
// classroom for that subject (classrooms/{cid}/members/{uid}), with a short list of recent activity and the server
// time of the update. Teachers' dashboards listen to those memberships, so they update live. Only the classroom's
// teacher can read a membership (firestore.rules); the private spaced-review schedule is not shared.
import { getClient, getStatus, refreshProfile } from './cloud.js';
import { SUBJECTS_META } from '../subjects.meta.js';
import { shareable, activityBetween, addActivity } from './classActivity.js';

const KEY_TO_SUBJECT = Object.fromEntries(SUBJECTS_META.map((s) => [s.storageKey, s.id]));
const SUBJECT_TO_KEY = Object.fromEntries(SUBJECTS_META.map((s) => [s.id, s.storageKey]));
export const ALL_KEYS = SUBJECTS_META.map((s) => s.storageKey);
const MAX_ACTIVITY = 20;

const readLocal = (key) => {
  try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; }
};

// The student's classrooms: [{ cid, subject, prev, activity }], loaded once per sign-in.
let roomsPromise = null;
export const forgetRooms = () => { roomsPromise = null; };

async function myRooms(c, uid) {
  roomsPromise ||= (async () => {
    const { F, db } = c;
    const enrolled = await F.getDocs(F.collection(db, 'users', uid, 'enrollments'));
    const rooms = await Promise.all(enrolled.docs.map(async (e) => {
      try {
        const [room, member] = await Promise.all([
          F.getDoc(F.doc(db, 'classrooms', e.id)),
          F.getDoc(F.doc(db, 'classrooms', e.id, 'members', uid)),
        ]);
        if (!room.exists() || !member.exists()) return null;
        const m = member.data();
        let prev = null;
        try { prev = m.progress ? JSON.parse(m.progress) : null; } catch { /* unreadable copy: start a new baseline */ }
        return { cid: e.id, subject: room.data().subject, prev, activity: Array.isArray(m.activity) ? m.activity : [] };
      } catch {
        return null;
      }
    }));
    return rooms.filter(Boolean);
  })().catch((e) => { roomsPromise = null; throw e; });
  return roomsPromise;
}

/** Shares the given subjects' saved progress (storage keys) with the student's classrooms for those subjects. */
export async function shareProgress(keys = ALL_KEYS) {
  const c = await getClient();
  const { user } = getStatus();
  if (!c || !user) return;
  const profile = getStatus().profile || (await refreshProfile().catch(() => null));
  if (profile?.role !== 'student') return;
  const subjects = new Set(keys.map((k) => KEY_TO_SUBJECT[k]).filter(Boolean));
  const rooms = (await myRooms(c, user.id)).filter((r) => subjects.has(r.subject));
  if (!rooms.length) return;
  const { F, db } = c;
  const b = F.writeBatch(db);
  const next = [];
  for (const r of rooms) {
    const state = shareable(readLocal(SUBJECT_TO_KEY[r.subject]));
    const activity = addActivity(activityBetween(r.prev, state), r.activity, MAX_ACTIVITY);
    b.update(F.doc(db, 'classrooms', r.cid, 'members', user.id), { progress: JSON.stringify(state), activity, activeAt: F.serverTimestamp() });
    next.push([r, state, activity]);
  }
  try {
    await b.commit();
    next.forEach(([r, state, activity]) => { r.prev = state; r.activity = activity; });
  } catch {
    forgetRooms(); // removed from a classroom, or offline: reload the list next time
  }
}
