import { School, Radio, ClipboardList } from 'lucide-react';
import { getStatus } from '../lib/cloud.js';
import { mySchoolName } from '../lib/teacherCodes.js';
import { useAsync } from '../lib/useAsync.js';
import { SUBJECTS_META } from '../subjects.meta.js';
import { SubjectBadge } from '../hub/parts.jsx';

/** Teacher landing page. Classrooms and the live dashboard arrive in the next phases; nothing here is made up. */
export default function Home() {
  const { profile } = getStatus();
  const school = useAsync(mySchoolName, [profile?.school_id]);
  const subjects = SUBJECTS_META.filter((s) => (profile?.subjects || []).includes(s.id));

  return (
    <div className="space-y-4">
      <section className="card p-5">
        <p className="text-sm font-bold text-slate-500">Welcome</p>
        <h1 className="font-display text-3xl font-black text-brand-dark">{profile?.full_name || 'Teacher'}</h1>
        {school.data && <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-slate-500"><School className="h-4 w-4" aria-hidden /> {school.data}</p>}
        <div className="mt-4 flex flex-wrap gap-2">
          {subjects.map((s) => (
            <span key={s.id} className="flex items-center gap-2 rounded-2xl border-2 border-slate-200 py-1 pl-1 pr-3 text-sm font-extrabold">
              <SubjectBadge subject={s} size={32} /> {s.title}
            </span>
          ))}
        </div>
      </section>

      <a href="#/teacher/classes" className="card flex items-center gap-3 p-5 transition hover:bg-brand-soft">
        <ClipboardList className="h-8 w-8 shrink-0 text-brand-dark" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="block font-display text-lg font-black">Your classrooms</span>
          <span className="block text-sm font-semibold text-slate-500">Create a classroom for each class you teach, share its code, and see who has joined.</span>
        </span>
      </a>

      <section className="card p-5">
        <h2 className="font-display text-lg font-black">Coming next</h2>
        <p className="mt-2 flex gap-3 text-sm font-semibold text-slate-600"><Radio className="h-5 w-5 shrink-0 text-brand-dark" aria-hidden /><span><b>Live classroom dashboard:</b> see each student's lessons, quiz results and progress update as they study, from their real activity.</span></p>
      </section>
    </div>
  );
}
