// Optional accounts and cloud save (Firebase). Without a configured project the app stays local-only and none of
// this loads. The Firebase library is imported on demand, so visitors who have never signed in never download it.
//
// Data (see firestore.rules, which is what actually enforces who may read or write what):
//   users/{uid}                 role, name, email, schoolId, subjects, codeId
//   users/{uid}/progress/{sid}  one subject's saved progress as JSON text
//   users/{uid}/attempts/{id}   first-try answers
import { SUBJECTS_META } from '../subjects.meta.js';
import { mergeState, sameState } from './merge.js';

const env = import.meta.env || {};
const CONFIG = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};
export const cloudEnabled = !!(CONFIG.apiKey && CONFIG.authDomain && CONFIG.projectId && CONFIG.appId);

const KEYS = SUBJECTS_META.map((s) => s.storageKey);
const KEY_TO_SUBJECT = Object.fromEntries(SUBJECTS_META.map((s) => [s.storageKey, s.id]));
const SUBJECT_TO_KEY = Object.fromEntries(SUBJECTS_META.map((s) => [s.id, s.storageKey]));
const PUSH_DELAY = 2500;
const SIGNED_IN_FLAG = 'iq:signedIn'; // lets start-up skip loading Firebase for people who never signed in

// ---- status, for the account button ---------------------------------------------------------------------------------
let status = { user: null, profile: null, state: 'idle', at: null, error: '' }; // state: idle | syncing | synced | error
const listeners = new Set();
const setStatus = (patch) => {
  status = { ...status, ...patch };
  listeners.forEach((fn) => fn(status));
};
export const getStatus = () => status;
export const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

// ---- Firebase, loaded on first use ----------------------------------------------------------------------------------
let fbPromise = null;
let startupDone = false;
let profileCreation = null; // set while sign-up writes the new profile, so nothing races it

const fb = () => {
  if (!cloudEnabled) return Promise.resolve(null);
  fbPromise ||= Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/firestore')]).then(([app, A, F]) => {
    const firebaseApp = app.initializeApp(CONFIG);
    const c = { app: firebaseApp, auth: A.getAuth(firebaseApp), db: F.getFirestore(firebaseApp), A, F };
    // Local testing only (npm run build with VITE_FIREBASE_EMULATOR=1): use the Firebase emulators on this computer.
    if (env.VITE_FIREBASE_EMULATOR === '1') {
      A.connectAuthEmulator(c.auth, 'http://127.0.0.1:9099', { disableWarnings: true });
      F.connectFirestoreEmulator(c.db, '127.0.0.1', 8080);
    }
    A.onAuthStateChanged(c.auth, (u) => onAuthChange(u));
    return c;
  });
  return fbPromise;
};
/** Firebase handles ({ app, auth, db, A: firebase/auth, F: firebase/firestore }), or null when no project is configured. */
export const getClient = () => fb();

function onAuthChange(u) {
  const user = u ? { id: u.uid, email: (u.email || '').toLowerCase() } : null;
  const was = status.user?.id;
  setStatus({ user, profile: user && user.id === was ? status.profile : null, state: user ? status.state : 'idle' });
  try {
    if (user) localStorage.setItem(SIGNED_IN_FLAG, '1');
    else localStorage.removeItem(SIGNED_IN_FLAG);
  } catch { /* private mode */ }
  // A sign-in after start-up: load the profile and bring this browser's progress together with the account's.
  if (startupDone && user && user.id !== was) {
    refreshProfile().catch(() => {});
    syncNow().then((changed) => changed && window.location.reload());
  }
}

const ok = (p) => p.catch((e) => { throw new Error(friendly(e)); });

// ---- raw storage (bypasses the write hook so merged data is not pushed straight back) -------------------------------
const rawSet = Storage.prototype.setItem;
const readLocal = (key) => {
  try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; }
};
const writeLocal = (key, value) => {
  try { rawSet.call(localStorage, key, JSON.stringify(value)); } catch { /* storage full or blocked */ }
};

// ---- profile (role comes from the database, never from the browser) -------------------------------------------------
const toProfile = (d) => d && ({ role: d.role, full_name: d.name || '', school_id: d.schoolId || null, subjects: d.subjects || [] });

async function createProfile(c, uid, email, name) {
  const { F, db } = c;
  await F.setDoc(F.doc(db, 'users', uid), {
    role: 'student', name: String(name || '').trim().slice(0, 80), email,
    schoolId: null, subjects: [], codeId: null, createdAt: F.serverTimestamp(),
  });
}

/** Loads the signed-in user's profile. Roles are enforced by the security rules; this is only for choosing what to show. */
export async function refreshProfile() {
  const c = await fb();
  if (!c || !status.user) return null;
  if (profileCreation) await profileCreation.catch(() => {});
  const { F, db } = c;
  const ref = F.doc(db, 'users', status.user.id);
  let snap = await F.getDoc(ref);
  if (!snap.exists()) {
    // sign-up was interrupted before the profile was written: create the default student profile now
    await createProfile(c, status.user.id, status.user.email, '');
    snap = await F.getDoc(ref);
  }
  const profile = toProfile(snap.data());
  setStatus({ profile });
  return profile;
}

// ---- attempts (first-try answers, so teachers can later see real accuracy) -------------------------------------------
let attemptQ = [];

/** Queues one first-attempt answer. Only signed-in users are logged; nothing is sent otherwise. */
export function logAttempt(courseKey, lessonId, qid, correct) {
  const subject = KEY_TO_SUBJECT[courseKey];
  if (!status.user || !subject) return;
  attemptQ.push({ subject, lesson: String(lessonId).slice(0, 100), qid: String(qid).slice(0, 200), correct: !!correct });
  if (attemptQ.length > 500) attemptQ = attemptQ.slice(-500);
  clearTimeout(timer);
  timer = setTimeout(flush, PUSH_DELAY);
}

async function flushAttempts() {
  const batch = attemptQ;
  if (!batch.length) return;
  attemptQ = [];
  const { F, db } = await fb();
  try {
    const b = F.writeBatch(db);
    batch.forEach((a) => b.set(F.doc(F.collection(db, 'users', status.user.id, 'attempts')), { ...a, at: F.serverTimestamp() }));
    await b.commit();
  } catch (e) {
    attemptQ = [...batch, ...attemptQ].slice(-500);
    throw e;
  }
}

// ---- push -----------------------------------------------------------------------------------------------------------
const dirty = new Set();
let timer = null;

async function push(keys) {
  const c = await fb();
  if (!c || !status.user || !keys.length) return;
  const { F, db } = c;
  const b = F.writeBatch(db);
  let n = 0;
  for (const key of keys) {
    const data = readLocal(key);
    const subject = KEY_TO_SUBJECT[key];
    if (!data || !subject) continue;
    b.set(F.doc(db, 'users', status.user.id, 'progress', subject), { json: JSON.stringify(data), updatedAt: F.serverTimestamp() });
    n += 1;
  }
  if (n) await b.commit();
}

// Phase 3: also share saved progress with the teachers of the student's classrooms (see classShare.js).
// Loaded on demand and never allowed to block or fail a save.
const shareWithClassrooms = (keys) => {
  if (!keys.length || !status.user) return;
  import('./classShare.js').then((m) => m.shareProgress(keys)).catch(() => {});
};

async function flush() {
  clearTimeout(timer);
  timer = null;
  const keys = [...dirty];
  dirty.clear();
  if ((!keys.length && !attemptQ.length) || !status.user) return;
  setStatus({ state: 'syncing' });
  try {
    await push(keys);
    shareWithClassrooms(keys);
    await flushAttempts();
    setStatus({ state: 'synced', at: Date.now(), error: '' });
  } catch (e) {
    keys.forEach((k) => dirty.add(k));
    setStatus({ state: 'error', error: friendly(e) });
    timer = setTimeout(flush, 15000); // retry later, e.g. once the connection is back
  }
}

let hooked = false;
function hookStorage() {
  if (hooked) return;
  hooked = true;
  Storage.prototype.setItem = function (key, value) {
    rawSet.call(this, key, value);
    if (this === window.localStorage && status.user && KEYS.includes(key)) {
      dirty.add(key);
      clearTimeout(timer);
      timer = setTimeout(flush, PUSH_DELAY);
    }
  };
  const now = () => (dirty.size || attemptQ.length) && flush();
  window.addEventListener('pagehide', now);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && now());
  window.addEventListener('online', now);
}

// ---- pull and merge -------------------------------------------------------------------------------------------------
/** Brings the account's copy together with this browser's. Returns true when local data changed. */
export async function syncNow() {
  const c = await fb();
  if (!c || !status.user) return false;
  const { F, db } = c;
  setStatus({ state: 'syncing' });
  try {
    const snap = await F.getDocs(F.collection(db, 'users', status.user.id, 'progress'));
    const remote = {};
    snap.forEach((d) => {
      const key = SUBJECT_TO_KEY[d.id];
      if (!key) return;
      try { remote[key] = JSON.parse(d.data().json); } catch { /* a damaged copy is ignored; this browser's wins */ }
    });
    let changed = false;
    const toPush = [];
    for (const key of KEYS) {
      const local = readLocal(key);
      const theirs = remote[key] || null;
      const merged = mergeState(local, theirs);
      if (!merged) continue;
      if (!sameState(merged, local)) {
        writeLocal(key, merged);
        changed = true;
      }
      if (!sameState(merged, theirs)) toPush.push(key);
    }
    await push(toPush);
    shareWithClassrooms(KEYS); // on sign-in and start-up, so teachers see current progress and "active now"
    setStatus({ state: 'synced', at: Date.now(), error: '' });
    return changed;
  } catch (e) {
    setStatus({ state: 'error', error: friendly(e) });
    return false;
  }
}

/** "Reset everything" for a signed-in user: stamps every subject as reset and uploads, so other devices follow. */
export async function resetEverything() {
  const stamp = { resetAt: Date.now() };
  KEYS.forEach((k) => localStorage.setItem(k, JSON.stringify(stamp)));
  await flush();
}

// ---- auth -----------------------------------------------------------------------------------------------------------
export function friendly(e) {
  const code = e?.code || '';
  const known = {
    'auth/invalid-credential': 'Wrong email or password.',
    'auth/invalid-login-credentials': 'Wrong email or password.',
    'auth/wrong-password': 'Wrong email or password.',
    'auth/user-not-found': 'Wrong email or password.',
    'auth/email-already-in-use': 'That email already has an account. Try signing in.',
    'auth/invalid-email': 'That email address is not valid.',
    'auth/missing-password': 'Enter your password.',
    'auth/weak-password': 'That password does not meet the requirements.',
    'auth/password-does-not-meet-requirements': 'That password does not meet the requirements.',
    'auth/too-many-requests': 'Too many tries. Wait a few minutes and try again.',
    'auth/network-request-failed': 'Could not reach the server. Check your connection and try again.',
    'auth/user-disabled': 'This account has been disabled. Ask your school.',
    'permission-denied': 'You do not have permission to do that.',
    unavailable: 'Could not reach the server. Check your connection and try again.',
  };
  return known[code] || e?.message || 'Something went wrong';
}

export async function signIn(email, password) {
  const { auth, A } = await fb();
  await ok(A.signInWithEmailAndPassword(auth, email.trim(), password));
}

/** Creates the account and its student profile, and signs in. Returns 'in'. */
export async function signUp(email, password, fullName = '') {
  const c = await fb();
  // Firebase reports the new sign-in before we have written the profile; hold profile loading until it exists.
  let release;
  profileCreation = new Promise((r) => { release = r; });
  try {
    const cred = await ok(c.A.createUserWithEmailAndPassword(c.auth, email.trim(), password));
    await ok(createProfile(c, cred.user.uid, (cred.user.email || email).trim().toLowerCase(), fullName));
  } finally {
    release();
    profileCreation = null;
  }
  await refreshProfile();
  return 'in';
}

export async function sendReset(email) {
  const { auth, A } = await fb();
  await ok(A.sendPasswordResetEmail(auth, email.trim()));
}

/** Changes the signed-in user's password. */
export async function setNewPassword(password) {
  const { auth, A } = await fb();
  await ok(A.updatePassword(auth.currentUser, password));
}

/** Saves, signs out and wipes this browser's copy, so the next person on a shared device starts clean. */
export async function signOut() {
  const { auth, A } = await fb();
  await flush();
  if (status.state === 'error') throw new Error('Your latest progress has not been saved yet. Check your connection and try again.');
  await A.signOut(auth);
  try {
    KEYS.forEach((k) => localStorage.removeItem(k));
    localStorage.removeItem(SIGNED_IN_FLAG);
  } catch { /* ignore */ }
  window.location.hash = '';
  window.location.reload();
}

// ---- start-up -------------------------------------------------------------------------------------------------------
const signedInBefore = () => {
  try { return localStorage.getItem(SIGNED_IN_FLAG) === '1'; } catch { return false; }
};

/** Call once before the first render. A returning signed-in user's progress is pulled first (bounded wait). */
export async function initCloud() {
  if (!cloudEnabled || startupDone) return;
  hookStorage();
  try {
    if (!signedInBefore()) return;
    const c = await fb();
    await Promise.race([c.auth.authStateReady(), new Promise((r) => setTimeout(r, 3000))]);
    if (status.user) {
      await Promise.race([Promise.all([syncNow(), refreshProfile()]), new Promise((r) => setTimeout(r, 3500))]);
    }
  } finally {
    startupDone = true;
  }
}
