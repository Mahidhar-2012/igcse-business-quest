import { Check, Circle } from 'lucide-react';
import { checkPassword } from '../lib/password.js';

const inputClass = 'mt-1 w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2.5 font-semibold outline-none focus:border-brand';

/** Password + confirm password, with a live checklist of the rules. Used by student and teacher sign-up and reset. */
export default function NewPasswordFields({ password, confirm, onPassword, onConfirm, label = 'Password' }) {
  const rules = checkPassword(password);
  const mismatch = confirm.length > 0 && confirm !== password;
  const matches = confirm.length > 0 && confirm === password;

  return (
    <div className="space-y-3">
      <label className="block">
        <span className="text-sm font-bold text-slate-500">{label}</span>
        <input type="password" autoComplete="new-password" required value={password} onChange={(e) => onPassword(e.target.value)} aria-describedby="pw-rules" className={inputClass} />
      </label>
      <ul id="pw-rules" aria-label="Password requirements" className="grid gap-1 rounded-xl bg-slate-50 p-3 text-xs font-bold sm:grid-cols-2">
        {rules.map((r) => (
          <li key={r.id} className={`flex items-center gap-1.5 ${r.ok ? 'text-emerald-700' : 'text-slate-500'}`}>
            {r.ok ? <Check className="h-3.5 w-3.5 shrink-0" aria-hidden /> : <Circle className="h-3.5 w-3.5 shrink-0" aria-hidden />}
            {r.label}
            <span className="sr-only">{r.ok ? '(met)' : '(not met yet)'}</span>
          </li>
        ))}
      </ul>
      <label className="block">
        <span className="text-sm font-bold text-slate-500">Confirm password</span>
        <input type="password" autoComplete="new-password" required value={confirm} onChange={(e) => onConfirm(e.target.value)} aria-invalid={mismatch || undefined} className={`${inputClass} ${mismatch ? '!border-rose-300' : ''}`} />
        {mismatch && <span className="text-xs font-bold text-rose-600">The passwords do not match.</span>}
        {matches && <span className="text-xs font-bold text-emerald-700">Passwords match.</span>}
      </label>
    </div>
  );
}
