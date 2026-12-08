import { School, Users, AlertTriangle, ClipboardList, Plus } from 'lucide-react';
import { getStatus } from '../lib/cloud.js';
import { mySchoolName } from '../lib/teacherCodes.js';
import { recentActivity, classStats } from '../lib/classActivity.js';
import { useAsync } from '../lib/useAsync.js';
import { SUBJECT_BY_ID } from '../lib/subjects.js';
import { SubjectBadge } from '../hub/parts.jsx';
import { Spinner, ErrorNote, Empty } from '../components/ui.jsx';
import { useLiveClassrooms } from './live.js';
import { classWork } from '../lib/assignWork.js';
import { dayKey } from '../lib/srs.js';
import { Stat, LiveBadge, Bar, ActivityFeed } from './parts.jsx';

/** Teacher dashboard: live overview of every classroom, built only from what students have actually done. */
export default function Home() {
  const { profile } = getStatus();
  const school = useAsync(mySchoolName, [profile?.school_id]);
  const { rooms, error, now } = useLiveClassrooms();

  const allStudents = rooms ? rooms.flatMap((r) => r.students.map((s) => ({ ...s, roomId: r.id, roomName: r.name }))) : [];
  const unique = new Set(allStudents.map((s) => s.id)).size;
  const stats = rooms ? classStats(allStudents) : null;
  const support = allStudents.filter((s) => s.flags.length).slice(0, 6);
  const today = dayKey();
  const work = rooms ? rooms.flatMap((r) => (r.assignments || []).map((a) => ({ a, r, w: classWork(a, r.students, today) }))) : [];
  const openWork = work.filter(({ a }) => a.due >= today);
  const behind = [];
  for (const { a, r, w } of work) for (const row of w.rows) if (row.overdue) behind.push({ a, r, s: row.student, row });

  return (
    <div className="space-y-4">
      <section className="flex flex-wrap items-end gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-slate-500">Welcome{school.data ? ` · ${school.data}` : ''}</p>
          <h1 className="font-display text-3xl font-black text-brand-dark">{profile?.full_name || 'Teacher'}</h1>
        </div>
        {rooms && rooms.length > 0 && <LiveBadge />}
      </section>

      <ErrorNote>{error}</ErrorNote>
      {!rooms && !error ? <Spinner label="Loading your classrooms…" /> : rooms && rooms.length === 0 ? (
        <div className="card space-y-3 p-5">
          <Empty icon={School} title="No classrooms yet">Create a classroom, share its code with your students, and their progress will appear here live.</Empty>
          <a href="#/teacher/classes" className="btn btn-green w-full"><Plus className="h-4 w-4" aria-hidden /> Create a classroom</a>
        </div>
      ) : rooms && (
        <>
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <Stat label="Classrooms" value={rooms.length} />
            <Stat label="Students" value={unique} hint={`${stats.started} have started`} />
            <Stat label="Active now" value={stats.activeNow} tone={stats.activeNow ? 'good' : 'default'} hint="in the last 5 minutes" />
            <Stat label="Avg progress" value={stats.avgProgress === null ? null : `${stats.avgProgress}%`} hint="lessons completed" />
            <Stat label="Open work" value={openWork.length} hint={openWork.length ? `${openWork.reduce((n, x) => n + x.w.complete, 0)} of ${openWork.reduce((n, x) => n + x.w.total, 0)} students finished` : 'no assignments due'} />
          </section>

          <div className="grid gap-4 lg:grid-cols-2">
            <section className="card p-4">
              <h2 className="mb-3 font-display text-lg font-black">Recent activity</h2>
              <ActivityFeed items={recentActivity(rooms, 12)} now={now} />
            </section>

            <section className="card p-4">
              <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-black"><AlertTriangle className="h-5 w-5 text-amber-600" aria-hidden /> May need support</h2>
              {support.length ? (
                <ul className="space-y-2">
                  {support.map((s) => (
                    <li key={`${s.roomId}-${s.id}`}>
                      <a href={`#/teacher/class/${s.roomId}/student/${s.id}`} className="block rounded-xl p-2 hover:bg-amber-50">
                        <span className="font-extrabold">{s.name || 'Student'}</span> <span className="text-xs font-semibold text-slate-500">· {s.roomName}</span>
                        <span className="block text-sm font-semibold text-slate-600">{s.flags[0]}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : <p className="text-sm font-semibold text-slate-500">{stats.started ? 'Nothing in the data so far suggests a student needs extra help.' : 'Not enough data yet. Support signals appear once students have studied.'}</p>}
              <p className="mt-2 text-xs font-semibold text-slate-400">Signals from real answers and activity, to start a conversation, not to judge.</p>
            </section>
          </div>

          <section className="card p-4">
            <h2 className="mb-2 font-display text-lg font-black">Not completing work</h2>
            {!work.length ? <p className="text-sm font-semibold text-slate-500">No assignments set yet. Set work from a classroom page.</p>
              : behind.length ? (
                <ul className="space-y-1">
                  {behind.slice(0, 10).map(({ a, r, s, row }) => (
                    <li key={`${r.id}-${a.id}-${s.id}`}>
                      <a href={`#/teacher/class/${r.id}/student/${s.id}`} className="flex flex-wrap items-baseline gap-x-2 rounded-lg px-1 py-0.5 text-sm hover:bg-rose-50">
                        <span className="font-extrabold">{s.name || 'Student'}</span>
                        <span className="font-semibold text-slate-600">{a.title} · {row.done}/{row.total} done</span>
                        <span className="text-xs font-bold text-rose-700">overdue · {r.name}</span>
                      </a>
                    </li>
                  ))}
                  {behind.length > 10 && <li className="text-xs font-bold text-slate-500">and {behind.length - 10} more; open each classroom for the full list</li>}
                </ul>
              ) : <p className="text-sm font-bold text-emerald-700">Nobody has overdue work.</p>}
          </section>

          <section>
            <div className="mb-2 flex items-center gap-2">
              <h2 className="font-display text-lg font-black">Your classrooms</h2>
              <a href="#/teacher/classes" className="ml-auto text-sm font-extrabold text-brand-dark hover:underline">Manage</a>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {rooms.map((r) => {
                const s = SUBJECT_BY_ID[r.subject];
                const st = classStats(r.students);
                return (
                  <li key={r.id}>
                    <a href={`#/teacher/class/${r.id}`} className="card flex h-full flex-col gap-2 p-4 transition hover:bg-brand-soft">
                      <span className="flex items-center gap-3">
                        {s && <SubjectBadge subject={s} size={40} />}
                        <span className="min-w-0 flex-1">
                          <span className="block font-extrabold leading-tight">{r.name}</span>
                          <span className="block text-xs font-semibold text-slate-500">{s?.title} · {r.joinCode}</span>
                        </span>
                      </span>
                      <span className="flex flex-wrap gap-x-3 text-xs font-bold text-slate-500">
                        <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" aria-hidden /> {st.total}</span>
                        <span className={st.activeNow ? 'text-emerald-700' : ''}>{st.activeNow} active now</span>
                        <span>{st.avgProgress === null ? 'no progress data yet' : `avg ${st.avgProgress}% of lessons`}</span>
                        {st.needSupport > 0 && <span className="text-amber-700">{st.needSupport} may need support</span>}
                      </span>
                      {st.avgProgress !== null && <Bar pct={st.avgProgress} />}
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>

          <p className="flex items-center gap-2 text-xs font-semibold text-slate-400"><ClipboardList className="h-4 w-4" aria-hidden /> Everything here comes from students' real activity and updates by itself.</p>
        </>
      )}
    </div>
  );
}
