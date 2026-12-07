import { useState } from 'react';
import { getStatus, signOut, setNewPassword } from '../lib/cloud.js';
import { mySchoolName } from '../lib/teacherCodes.js';
import { useAsync } from '../lib/useAsync.js';
import { SUBJECT_BY_ID } from '../lib/subjects.js';
import { newPasswordProblem } from '../lib/password.js';
import NewPasswordFields from '../components/NewPasswordFields.jsx';
import { ErrorNote } from '../components/ui.jsx';

const ROLE = { teacher: 'Teacher', school_admin: 'School administrator' };

function Details() {
  const st = getStatus();
  const school = useAsync(mySchoolName, [st.profile?.school_id]);
  const subjects = (st.profile?.subjects || []).map((id) => SUBJECT_BY_ID[id]?.title || id);
  return (
    <div className="card space-y-2 p-4">
      <h2 className="font-display text-lg font-black">Your details</h2>
      <p className="text-sm font-semibold text-slate-500">Name (students see this): <b className="text-slate-800">{st.profile?.full_name || '—'}</b></p>
      <p className="text-sm font-semibold text-slate-500">Role: <b className="text-slate-800">{ROLE[st.profile?.role] || '—'}</b></p>
      {subjects.length > 0 && <p className="text-sm font-semibold text-slate-500">Subject{subjects.length === 1 ? '' : 's'}: <b className="text-slate-800">{subjects.join(', ')}</b></p>}
      {school.data && <p className="text-sm font-semibold text-slate-500">School: <b className="text-slate-800">{school.data}</b></p>}
      <p className="text-sm font-semibold text-slate-500">Email: {st.user.email}</p>
      <p className="text-xs font-semibold text-slate-500">Your name, subjects and school come from your teacher identification code. Ask your school to change them.</p>
    </div>
  );
}

function ChangePassword() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ kind: '', text: '' });
  const submit = async (e) => {
    e.preventDefault();
    const problem = newPasswordProblem(password, confirm);
    if (problem) { setMsg({ kind: 'err', text: problem }); return; }
    setBusy(true);
    setMsg({ kind: '', text: '' });
    try {
      await setNewPassword(password);
      setPassword('');
      setConfirm('');
      setMsg({ kind: 'ok', text: 'Password changed.' });
    } catch (x) {
      const text = /recent-login/.test(x.message) ? 'For your security, sign out and sign in again, then change your password.' : x.message;
      setMsg({ kind: 'err', text });
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="card space-y-3 p-4">
      <h2 className="font-display text-lg font-black">Change password</h2>
      <NewPasswordFields label="New password" password={password} confirm={confirm} onPassword={setPassword} onConfirm={setConfirm} />
      {msg.kind === 'ok' && <p role="status" className="text-sm font-bold text-emerald-700">{msg.text}</p>}
      {msg.kind === 'err' && <ErrorNote>{msg.text}</ErrorNote>}
      <button type="submit" disabled={busy} className="btn btn-green">{busy ? 'Saving…' : 'Change password'}</button>
    </form>
  );
}

export default function Profile() {
  const [err, setErr] = useState('');
  const leave = () => signOut().catch((x) => setErr(x.message));
  return (
    <div className="mx-auto max-w-lg space-y-4">
      <Details />
      <ChangePassword />
      <div className="card space-y-2 p-4">
        <ErrorNote>{err}</ErrorNote>
        <button type="button" onClick={leave} className="btn btn-red">Sign out</button>
      </div>
    </div>
  );
}
