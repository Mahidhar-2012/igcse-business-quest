import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { GraduationCap, LayoutDashboard, UserRound, ArrowLeft, KeyRound, School } from 'lucide-react';
import { Logo } from '../hub/parts.jsx';
import { getStatus, subscribe, refreshProfile, signIn, signUp, sendReset, signOut } from '../lib/cloud.js';
import { redeemTeacherCode, cleanCode } from '../lib/teacherCodes.js';
import { newPasswordProblem } from '../lib/password.js';
import { Spinner, ErrorNote, TextField } from '../components/ui.jsx';
import NewPasswordFields from '../components/NewPasswordFields.jsx';
import Home from './Home.jsx';
import Profile from './Profile.jsx';
import AdminCodes from './AdminCodes.jsx';
import Classrooms from './Classrooms.jsx';
import ClassroomView from './ClassroomView.jsx';
import StudentProfile from './StudentProfile.jsx';

// The identification code typed at sign-up, kept for this tab until the new account redeems it.
const PENDING = 'iq:pendingTeacherCode';
const readPending = () => { try { return sessionStorage.getItem(PENDING) || ''; } catch { return ''; } };
const writePending = (v) => { try { if (v) sessionStorage.setItem(PENDING, v); else sessionStorage.removeItem(PENDING); } catch { /* ignore */ } };

function Frame({ children, nav }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b-2 border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2">
          <a href="#/teacher" className="flex items-center gap-2" aria-label="Teacher portal home">
            <Logo size={32} />
            <span className="font-display text-lg font-black leading-none text-brand-dark">IGCSE Quest <span className="text-slate-500">Teacher</span></span>
          </a>
          {nav}
          <a href="#/" className="ml-auto flex items-center gap-1 text-sm font-extrabold text-slate-500 hover:text-brand-dark"><ArrowLeft className="h-4 w-4" aria-hidden /> Student app</a>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="mx-auto max-w-5xl px-4 py-5 outline-none">{children}</main>
    </div>
  );
}

function Card({ title, children }) {
  return (
    <div className="mx-auto mt-6 max-w-sm">
      <div className="card p-5">
        <h1 className="mb-3 flex items-center gap-2 font-display text-2xl font-black"><GraduationCap className="h-6 w-6 text-brand-dark" aria-hidden /> {title}</h1>
        {children}
      </div>
    </div>
  );
}

function TeacherAuth() {
  const [mode, setMode] = useState('in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ kind: '', text: '' });
  const submit = async (e) => {
    e.preventDefault();
    setMsg({ kind: '', text: '' });
    if (mode === 'up') {
      const problem = newPasswordProblem(password, confirm);
      if (problem) { setMsg({ kind: 'err', text: problem }); return; }
      if (code.length < 6) { setMsg({ kind: 'err', text: 'Enter the teacher identification code your school gave you.' }); return; }
    }
    setBusy(true);
    try {
      if (mode === 'in') await signIn(email, password);
      else if (mode === 'up') {
        writePending(code); // redeemed as soon as the new account is signed in (see Activate)
        await signUp(email, password, '');
      } else {
        await sendReset(email);
        setMsg({ kind: 'ok', text: 'If that email has an account, a reset link is on its way.' });
      }
    } catch (x) {
      if (mode === 'up') writePending('');
      setMsg({ kind: 'err', text: x.message });
    } finally {
      setBusy(false);
    }
  };
  const go = (m) => { setMode(m); setConfirm(''); setMsg({ kind: '', text: '' }); };
  return (
    <Card title={{ in: 'Teacher sign in', up: 'Create teacher account', reset: 'Reset password' }[mode]}>
      <form onSubmit={submit} className="space-y-3">
        <TextField label="Email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        {mode === 'in' && <TextField label="Password" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />}
        {mode === 'up' && (
          <>
            <NewPasswordFields password={password} confirm={confirm} onPassword={setPassword} onConfirm={setConfirm} />
            <TextField label="Teacher identification code" required autoComplete="off" spellCheck={false} value={code} onChange={(e) => setCode(cleanCode(e.target.value))} hint="Issued by your school. It sets your name, subject and school, so you only enter it once." />
          </>
        )}
        {msg.text && <p role="status" className={`rounded-xl px-3 py-2 text-sm font-bold ${msg.kind === 'err' ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}>{msg.text}</p>}
        <button type="submit" disabled={busy} className="btn btn-green w-full">{busy ? 'Please wait…' : { in: 'Sign in', up: 'Create teacher account', reset: 'Send link' }[mode]}</button>
        <div className="flex flex-wrap justify-between gap-2 text-sm font-bold text-brand-dark">
          {mode !== 'in' && <button type="button" onClick={() => go('in')} className="underline">Sign in</button>}
          {mode !== 'up' && <button type="button" onClick={() => go('up')} className="underline">Create teacher account</button>}
          {mode === 'in' && <button type="button" onClick={() => go('reset')} className="underline">Forgot password?</button>}
        </div>
        {mode === 'in' && <p className="text-xs font-semibold text-slate-500">Students sign in from the account button on the student app, not here.</p>}
      </form>
    </Card>
  );
}

function Activate({ st }) {
  const [code, setCode] = useState(readPending);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const auto = useRef(false);
  const redeem = async (value) => {
    setBusy(true);
    setErr('');
    try {
      await redeemTeacherCode(value);
    } catch (x) {
      setErr(x.message);
    } finally {
      writePending('');
      setBusy(false);
    }
  };
  // Just signed up with a code: redeem it straight away.
  useEffect(() => {
    if (auto.current) return;
    auto.current = true;
    const pending = readPending();
    if (pending) redeem(pending);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const submit = (e) => { e.preventDefault(); redeem(code); };
  if (busy) return <Card title="Setting up your teacher account"><Spinner label="Checking your code…" /></Card>;
  return (
    <Card title="Activate teacher access">
      <p className="mb-3 text-sm font-semibold text-slate-500">Signed in as {st.user.email}. Enter the teacher identification code your school gave you.</p>
      <form onSubmit={submit} className="space-y-3">
        <TextField label="Teacher identification code" required autoComplete="off" spellCheck={false} value={code} onChange={(e) => setCode(cleanCode(e.target.value))} />
        <ErrorNote>{err}</ErrorNote>
        <button type="submit" disabled={code.length < 6} className="btn btn-green w-full">Activate</button>
      </form>
      <p className="mt-3 text-xs font-semibold text-slate-500">Until a valid code is entered this is a student account, and student accounts cannot use the teacher portal.</p>
      <button type="button" onClick={() => signOut()} className="mt-2 text-sm font-bold underline">Sign out</button>
    </Card>
  );
}

const NAV = {
  teacher: [['', 'Home', LayoutDashboard], ['classes', 'Classes', School], ['profile', 'Profile', UserRound]],
  school_admin: [['', 'Teacher codes', KeyRound], ['profile', 'Profile', UserRound]],
};

function Portal({ path, role }) {
  const [a, b, c, d] = path;
  const nav = (
    <nav aria-label="Teacher" className="flex gap-1">
      {NAV[role].map(([seg, label, Icon]) => {
        const on = (a || '') === seg || (seg === 'classes' && a === 'class');
        return (
          <a key={label} href={`#/teacher${seg ? `/${seg}` : ''}`} aria-current={on ? 'page' : undefined} className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-extrabold transition ${on ? 'bg-brand-soft text-brand-dark' : 'text-slate-500 hover:bg-slate-100'}`}>
            <Icon className="h-4 w-4" aria-hidden /> {label}
          </a>
        );
      })}
    </nav>
  );
  let body;
  if (a === 'profile') body = <Profile />;
  else if (role === 'school_admin') body = <AdminCodes />;
  else if (a === 'classes') body = <Classrooms />;
  else if (a === 'class' && b && c === 'student' && d) body = <StudentProfile key={`${b}/${d}`} classroomId={b} studentId={d} />;
  else if (a === 'class' && b) body = <ClassroomView key={b} classroomId={b} />;
  else body = <Home />;
  return <Frame nav={nav}>{body}</Frame>;
}

/** Teacher portal gate. The role shown here comes from the database; the security rules enforce what each role may do. */
export default function TeacherApp({ path }) {
  const st = useSyncExternalStore(subscribe, getStatus);
  const [profileTried, setProfileTried] = useState(false);

  useEffect(() => {
    if (!st.user) { setProfileTried(false); return; }
    let live = true;
    if (!st.profile) refreshProfile().catch(() => {}).finally(() => live && setProfileTried(true));
    return () => { live = false; };
  }, [st.user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!st.user) return <Frame><TeacherAuth /></Frame>;
  if (!st.profile && !profileTried) return <Frame><Spinner /></Frame>;
  if (!st.profile) return <Frame><Card title="Could not load your account"><ErrorNote onRetry={() => { setProfileTried(false); refreshProfile().catch(() => {}).finally(() => setProfileTried(true)); }}>Check your connection and try again.</ErrorNote></Card></Frame>;
  if (st.profile.role === 'student') return <Frame><Activate st={st} /></Frame>;
  return <Portal path={path} role={st.profile.role} />;
}
