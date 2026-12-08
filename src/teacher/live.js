// Live classroom data for the teacher's dashboards (Phase 3). Each classroom's roster is a Firestore listener, so
// every view built on these hooks updates by itself when a student studies, joins or leaves.
import { useEffect, useState } from 'react';
import { listTeacherClassrooms, watchRoster, watchMember, watchAssignments } from '../lib/classrooms.js';
import { studentView } from '../lib/classActivity.js';
import { dayKey } from '../lib/srs.js';

const LOST = 'Lost the live connection. Check your internet; the page reconnects by itself.';

/** The current time, refreshed every 30 seconds so "active now" and "5 min ago" stay true. */
export function useNow(every = 30000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), every);
    return () => clearInterval(t);
  }, [every]);
  return now;
}

/** All of the teacher's active classrooms, each with live `students` (see studentView). */
export function useLiveClassrooms() {
  const [rooms, setRooms] = useState(null);
  const [error, setError] = useState('');
  const now = useNow();

  useEffect(() => {
    let live = true;
    const stops = [];
    (async () => {
      try {
        const list = (await listTeacherClassrooms()).filter((r) => !r.archived);
        if (!live) return;
        if (!list.length) { setRooms([]); return; }
        const rosters = {};
        const work = {};
        const publish = () => {
          if (live && list.every((r) => rosters[r.id] && work[r.id])) {
            setRooms(list.map((r) => ({ ...r, members: rosters[r.id], assignments: work[r.id] })));
          }
        };
        for (const r of list) {
          const offs = await Promise.all([
            watchRoster(r.id, (members) => { rosters[r.id] = members; setError(''); publish(); }, () => live && setError(LOST)),
            watchAssignments(r.id, (list2) => { work[r.id] = list2; publish(); }, () => live && setError(LOST)),
          ]);
          if (live) stops.push(...offs); else offs.forEach((off) => off());
        }
      } catch {
        if (live) setError('Could not load your classrooms. Check your connection and refresh.');
      }
    })();
    return () => { live = false; stops.forEach((off) => off()); };
  }, []);

  const today = dayKey();
  return {
    rooms: rooms && rooms.map((r) => ({ ...r, students: r.members.map((m) => studentView(m, r.subject, today, now)) })),
    error,
    now,
  };
}

/** One classroom's live students (see studentView). */
export function useLiveRoster(room) {
  const [members, setMembers] = useState(null);
  const [error, setError] = useState('');
  const now = useNow();
  useEffect(() => {
    if (!room) return undefined;
    let live = true;
    let stop = null;
    watchRoster(room.id, (m) => { if (live) { setMembers(m); setError(''); } }, () => live && setError(LOST))
      .then((off) => { if (live) stop = off; else off(); })
      .catch(() => live && setError('Could not load the students. Check your connection.'));
    return () => { live = false; stop?.(); };
  }, [room?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const today = dayKey();
  return { students: members && room ? members.map((m) => studentView(m, room.subject, today, now)) : null, error, now };
}

/** One student in one classroom, live. `student` is null once loaded if they are no longer in the classroom. */
export function useLiveStudent(room, sid) {
  const [member, setMember] = useState(undefined);
  const [error, setError] = useState('');
  const now = useNow();
  useEffect(() => {
    if (!room) return undefined;
    let live = true;
    let stop = null;
    watchMember(room.id, sid, (m) => { if (live) { setMember(m); setError(''); } }, () => live && setError(LOST))
      .then((off) => { if (live) stop = off; else off(); })
      .catch(() => live && setError('Could not load this student. Check your connection.'));
    return () => { live = false; stop?.(); };
  }, [room?.id, sid]); // eslint-disable-line react-hooks/exhaustive-deps
  const today = dayKey();
  return { student: member === undefined ? undefined : member && studentView(member, room.subject, today, now), error, now };
}

/** A classroom's assignments, live. */
export function useLiveAssignments(room) {
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!room) return undefined;
    let live = true;
    let stop = null;
    watchAssignments(room.id, (a) => { if (live) { setList(a); setError(''); } }, () => live && setError(LOST))
      .then((off) => { if (live) stop = off; else off(); })
      .catch(() => live && setError('Could not load the assignments. Check your connection.'));
    return () => { live = false; stop?.(); };
  }, [room?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  return { assignments: list, error };
}
