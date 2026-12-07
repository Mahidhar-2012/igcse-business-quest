import { useSyncExternalStore } from 'react';
import { School } from 'lucide-react';
import { getStatus, subscribe } from '../lib/cloud.js';
import { openAccount } from '../hub/Account.jsx';
import { Empty, Spinner } from '../components/ui.jsx';

/**
 * Student "My Classrooms" area. Phase 1 (accounts) is in place; joining a classroom with a code, announcements and
 * assignments arrive in Phase 2, so a signed-in student is told that honestly rather than shown an empty shell.
 */
export default function ClassesTab() {
  const st = useSyncExternalStore(subscribe, getStatus);

  if (!st.user) {
    return (
      <div className="card mt-4 space-y-3 p-5">
        <h2 className="flex items-center gap-2 font-display text-xl font-black"><School className="h-6 w-6 text-brand-dark" aria-hidden /> My Classrooms</h2>
        <p className="text-sm font-semibold text-slate-500">Every lesson, quiz and note in the app works without an account. Sign in to also:</p>
        <ul className="list-disc space-y-1 pl-5 text-sm font-semibold text-slate-600">
          <li>keep your progress safe and use it on any device</li>
          <li>join your teacher's classroom with a class code (coming next)</li>
          <li>see your teacher's assignments (coming soon)</li>
        </ul>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => openAccount('in')} className="btn btn-green">Sign in</button>
          <button type="button" onClick={() => openAccount('up')} className="btn btn-ghost">Create account</button>
        </div>
        <p className="text-xs font-semibold text-slate-500">Teacher? Use the <a href="#/teacher" className="font-extrabold underline">teacher portal</a> instead.</p>
      </div>
    );
  }
  if (!st.profile) return <div className="mt-4"><Spinner /></div>;
  if (st.profile.role !== 'student') {
    return <div className="mt-4"><Empty icon={School} title="This is a teacher account">Open the <a href="#/teacher" className="font-extrabold underline">teacher portal</a> to manage your classes.</Empty></div>;
  }
  return (
    <div className="card mt-4 space-y-2 p-5">
      <h2 className="flex items-center gap-2 font-display text-xl font-black"><School className="h-6 w-6 text-brand-dark" aria-hidden /> My Classrooms</h2>
      <p className="text-sm font-semibold text-slate-600">You're signed in{st.profile.full_name ? ` as ${st.profile.full_name}` : ''}, and your progress is saved to your account.</p>
      <p className="text-sm font-semibold text-slate-500">Joining your teacher's classroom with a class code is coming in the next update. When it arrives, your teacher will give you a code to enter here.</p>
    </div>
  );
}
