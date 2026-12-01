import type { HouseholdKid } from '@/content/member';
import p from '../page.module.css';
import type { PersonForm } from './personForm';

type Props = { form: PersonForm; kids: HouseholdKid[]; set: (change: Partial<PersonForm>) => void };

/** The inputs for a kid, another guardian or an approved pickup adult. */
export default function PersonFields({ form: f, kids, set }: Props) {
  const field = (label: string, key: keyof PersonForm, extra: Record<string, string> = {}) => (
    <label className={p.field}>
      {label}
      <input className={p.input} value={f[key] as string} onChange={(e) => set({ [key]: e.target.value })} {...extra} />
    </label>
  );
  if (f.kind === 'kid') {
    return (
      <div className={p.form}>
        {field('Name', 'name', { autoComplete: 'off' })}
        <div className={p.twoCols}>
          {field('Year Born', 'born', { inputMode: 'numeric', maxLength: '4', placeholder: '2015' })}
          {field('Note (Optional)', 'note', { placeholder: 'Team, school or anything hosts should know' })}
        </div>
        <p className={p.muted}>Kids are never contacted directly. Messages about them come to you.</p>
      </div>
    );
  }
  return (
    <div className={p.form}>
      <div className={p.twoCols}>
        {field('Name', 'name', { autoComplete: 'off' })}
        {field('Relationship', 'relation', { placeholder: f.kind === 'guardian' ? 'Parent' : 'Aunt, grandparent…' })}
      </div>
      <div className={p.twoCols}>
        {field(f.kind === 'guardian' ? 'Email' : 'Email (Optional)', 'email', { type: 'email', autoComplete: 'off' })}
        {field('Phone (Optional)', 'phone', { type: 'tel', autoComplete: 'off' })}
      </div>
      {f.kind === 'guardian' && field('Their Share of Payments (%)', 'payShare', { inputMode: 'numeric', maxLength: '3', placeholder: '40' })}
      {f.kind === 'pickup' && (
        <>
          <fieldset className={p.field} style={{ border: 0, padding: 0, margin: 0 }}>
            <legend style={{ marginBottom: 6 }}>May Pick Up</legend>
            <span className={p.checks}>
              {kids.map((k) => (
                <label key={k.id} className={p.check}>
                  <input type="checkbox" checked={f.kids.includes(k.id)} onChange={(e) => set({ kids: e.target.checked ? [...f.kids, k.id] : f.kids.filter((id) => id !== k.id) })} />
                  {k.name}
                </label>
              ))}
            </span>
          </fieldset>
          {field('Vehicle (Optional)', 'vehicle', { placeholder: 'Make, model and colour' })}
          <p className={p.muted}>Hosts check this adult at pick-up. Anyone not on the list is turned away and you’re contacted.</p>
        </>
      )}
    </div>
  );
}
