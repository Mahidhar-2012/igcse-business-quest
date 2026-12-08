// Classrooms, join codes and enrolment (Firebase). firestore.rules decides who may read or write each document; these
// helpers only shape the calls and turn failures into plain messages.
//
//   classrooms/{cid}                 teacher's classroom; classrooms/{cid}/members/{sid} is the roster
//   joinCodes/{CODE}                 the code is the document id, so codes are unique
//   users/{sid}/enrollments/{cid}    a student's own list of classrooms
import { getClient, getStatus } from './cloud.js';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O or 1/I look-alikes
const CODE_LENGTH = 7;

/** Upper-cases and strips anything that is not a letter or digit, as a class code is typed. */
export const cleanJoinCode = (v) => String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, CODE_LENGTH);

/** A new random class code, e.g. "K7MQ2XR". */
export function newJoinCode() {
  const r = crypto.getRandomValues(new Uint8Array(CODE_LENGTH));
  return [...r].map((n) => ALPHABET[n % ALPHABET.length]).join('');
}

const fb = async () => {
  const c = await getClient();
  if (!c) throw new Error('Accounts are not set up on this site yet.');
  return c;
};
const me = () => {
  const { user, profile } = getStatus();
  if (!user || !profile) throw new Error('Sign in first.');
  return { uid: user.id, profile };
};
const millis = (t) => (t?.toMillis ? t.toMillis() : 0);
const toRoom = (snap) => ({ id: snap.id, ...snap.data(), createdAt: millis(snap.data().createdAt) });

/** One roster entry: who, when they joined, and (Phase 3) what they have shared with the teacher. */
const memberOf = (d) => {
  const m = d.data();
  let progress = null;
  try { progress = m.progress ? JSON.parse(m.progress) : null; } catch { /* unreadable: treated as no data */ }
  return {
    id: d.id,
    name: m.name || '',
    joinedAt: millis(m.joinedAt),
    progress,
    activity: Array.isArray(m.activity) ? m.activity : [],
    activeAt: millis(m.activeAt),
  };
};

/** Calls onChange with one student's roster entry now and whenever it changes. */
export async function watchMember(cid, sid, onChange, onError) {
  const { F, db } = await fb();
  return F.onSnapshot(F.doc(db, 'classrooms', cid, 'members', sid),
    (snap) => onChange(snap.exists() ? memberOf(snap) : null),
    (e) => onError?.(e));
}

// ---- teacher ----------------------------------------------------------------------------------------------------------
/** Creates a classroom with a fresh unique code. Returns { id, joinCode }. */
export async function createClassroom({ name, subject, grade = '', section = '', academicYear }) {
  const { F, db } = await fb();
  const { uid, profile } = me();
  const ref = F.doc(F.collection(db, 'classrooms'));
  for (let tries = 0; tries < 5; tries += 1) {
    const joinCode = newJoinCode();
    const b = F.writeBatch(db);
    b.set(ref, {
      name: String(name).trim().slice(0, 80),
      subject,
      grade: String(grade).trim().slice(0, 20),
      section: String(section).trim().slice(0, 20),
      academicYear: String(academicYear).trim().slice(0, 12),
      schoolId: profile.school_id,
      teacherId: uid,
      teacherName: profile.full_name,
      joinCode,
      archived: false,
      createdAt: F.serverTimestamp(),
    });
    b.set(F.doc(db, 'joinCodes', joinCode), { classroomId: ref.id, active: true });
    try {
      await b.commit();
      return { id: ref.id, joinCode };
    } catch (e) {
      // A refused write here almost always means the random code was already taken: try another one.
      if (e?.code !== 'permission-denied') throw new Error('Could not create the classroom. Check your connection and try again.');
    }
  }
  throw new Error('Could not create the classroom. Please try again.');
}

/** The signed-in teacher's classrooms, newest first, each with its number of students. */
export async function listTeacherClassrooms() {
  const { F, db } = await fb();
  const { uid } = me();
  const snap = await F.getDocs(F.query(F.collection(db, 'classrooms'), F.where('teacherId', '==', uid)));
  const rooms = snap.docs.map(toRoom);
  await Promise.all(rooms.map(async (r) => {
    try {
      r.studentCount = (await F.getCountFromServer(F.collection(db, 'classrooms', r.id, 'members'))).data().count;
    } catch {
      r.studentCount = null;
    }
  }));
  return rooms.sort((a, b) => b.createdAt - a.createdAt);
}

export async function getClassroom(cid) {
  const { F, db } = await fb();
  const snap = await F.getDoc(F.doc(db, 'classrooms', cid));
  if (!snap.exists()) throw new Error('Classroom not found.');
  return toRoom(snap);
}

/** Calls onChange with the roster (sorted by name) now and whenever a student joins, leaves or is removed. */
export async function watchRoster(cid, onChange, onError) {
  const { F, db } = await fb();
  return F.onSnapshot(
    F.collection(db, 'classrooms', cid, 'members'),
    (snap) => onChange(snap.docs
      .map((d) => memberOf(d))
      .sort((a, b) => (a.name || '').localeCompare(b.name || ''))),
    (e) => onError?.(e),
  );
}

export async function removeStudent(cid, sid) {
  const { F, db } = await fb();
  const b = F.writeBatch(db);
  b.delete(F.doc(db, 'classrooms', cid, 'members', sid));
  b.delete(F.doc(db, 'users', sid, 'enrollments', cid));
  await b.commit();
}

export async function updateClassroom(cid, fields) {
  const { F, db } = await fb();
  const allowed = ['name', 'grade', 'section', 'academicYear'];
  const patch = Object.fromEntries(Object.entries(fields).filter(([k]) => allowed.includes(k)).map(([k, v]) => [k, String(v).trim()]));
  await F.updateDoc(F.doc(db, 'classrooms', cid), patch);
}

/** Archiving also switches the join code off, so nobody new can join; restoring switches it back on. */
export async function setArchived(room, archived) {
  const { F, db } = await fb();
  const b = F.writeBatch(db);
  b.update(F.doc(db, 'classrooms', room.id), { archived });
  b.update(F.doc(db, 'joinCodes', room.joinCode), { active: !archived });
  await b.commit();
}

// ---- student ----------------------------------------------------------------------------------------------------------
/** Joins the classroom for a class code. Returns the classroom id. */
export async function joinClassroom(rawCode) {
  const { F, db } = await fb();
  const { uid, profile } = me();
  const code = cleanJoinCode(rawCode);
  if (code.length !== CODE_LENGTH) throw new Error('A class code has 7 letters and numbers.');
  let codeSnap;
  try {
    codeSnap = await F.getDoc(F.doc(db, 'joinCodes', code));
  } catch {
    throw new Error('Could not check the code. Check your connection and try again.');
  }
  if (!codeSnap.exists()) throw new Error('That class code is not valid. Check it with your teacher.');
  const { classroomId, active } = codeSnap.data();
  if (!active) throw new Error('That classroom is not taking new students. Ask your teacher.');
  const memberRef = F.doc(db, 'classrooms', classroomId, 'members', uid);
  if ((await F.getDoc(memberRef).catch(() => null))?.exists()) throw new Error('You are already in this classroom.');
  const b = F.writeBatch(db);
  b.set(memberRef, { name: profile.full_name, code, joinedAt: F.serverTimestamp() });
  b.set(F.doc(db, 'users', uid, 'enrollments', classroomId), { code, joinedAt: F.serverTimestamp() });
  try {
    await b.commit();
  } catch (e) {
    if (e?.code === 'permission-denied') throw new Error('Could not join this classroom. It may be closed, or this may not be a student account.');
    throw new Error('Could not join. Check your connection and try again.');
  }
  import('./classShare.js').then((m) => { m.forgetRooms(); return m.shareProgress(); }).catch(() => {});
  return classroomId;
}

/** The classrooms the signed-in student has joined, newest first. */
export async function listMyClassrooms() {
  const { F, db } = await fb();
  const { uid } = me();
  const snap = await F.getDocs(F.collection(db, 'users', uid, 'enrollments'));
  const rooms = await Promise.all(snap.docs.map(async (d) => {
    try {
      const room = toRoom(await F.getDoc(F.doc(db, 'classrooms', d.id)));
      return { ...room, joinedAt: millis(d.data().joinedAt) };
    } catch {
      return null; // removed by the teacher a moment ago, or no longer readable
    }
  }));
  return rooms.filter(Boolean).sort((a, b) => b.joinedAt - a.joinedAt);
}

export async function leaveClassroom(cid) {
  const { F, db } = await fb();
  const { uid } = me();
  const b = F.writeBatch(db);
  b.delete(F.doc(db, 'classrooms', cid, 'members', uid));
  b.delete(F.doc(db, 'users', uid, 'enrollments', cid));
  await b.commit();
  import('./classShare.js').then((m) => m.forgetRooms()).catch(() => {});
}

// ---- Phase 4: assignments (classrooms/{cid}/assignments/{aid}) -------------------------------------------------------
const workOf = (d) => {
  const a = d.data();
  return { id: d.id, title: a.title || '', note: a.note || '', due: a.due || '', items: Array.isArray(a.items) ? a.items : [], createdAt: a.createdAt?.toMillis?.() || 0 };
};
const cleanWork = ({ title, note = '', due, items }) => ({
  title: String(title).trim().slice(0, 80),
  note: String(note || '').trim().slice(0, 500),
  due,
  items: items.slice(0, 30).map(({ k, id, title: t }) => ({ k, id, title: String(t || '').slice(0, 120) })),
});

/** Sets new work for a classroom (its teacher only, enforced by the rules). */
export async function createAssignment(cid, work) {
  const { F, db } = await fb();
  const ref = await F.addDoc(F.collection(db, 'classrooms', cid, 'assignments'), { ...cleanWork(work), createdAt: F.serverTimestamp() });
  return ref.id;
}

/** Changes an assignment's title, note, due date or items. */
export async function updateAssignment(cid, aid, work) {
  const { F, db } = await fb();
  await F.updateDoc(F.doc(db, 'classrooms', cid, 'assignments', aid), cleanWork(work));
}

export async function deleteAssignment(cid, aid) {
  const { F, db } = await fb();
  await F.deleteDoc(F.doc(db, 'classrooms', cid, 'assignments', aid));
}

/** Live list of a classroom's assignments, for its teacher or its students. Returns an unsubscribe function. */
export async function watchAssignments(cid, onChange, onError) {
  const { F, db } = await fb();
  return F.onSnapshot(
    F.collection(db, 'classrooms', cid, 'assignments'),
    (snap) => onChange(snap.docs.map(workOf)),
    (e) => onError?.(e),
  );
}
