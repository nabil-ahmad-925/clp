import { SELF_ID_GENDERS, SELF_ID_RACES, type SelfId } from '@/content/jobApplication';
import c from './jobs.module.css';

/**
 * Voluntary self-ID on Apply with CLP (adults only): two optional questions, sent apart from the application. The
 * hiring team never sees the answers; CLP and the partner see totals only, never a group under 5 people.
 */
export default function SelfIdFields({ value, onChange }: { value: SelfId; onChange: (v: SelfId) => void }) {
  return (
    <fieldset className={c.applyField}>
      <legend>
        Voluntary self-ID <span className={c.optional}>(optional)</span>
      </legend>
      <span className={c.optional}>Skipping these never affects your application. Your answers are kept apart from it, never shown to the hiring team, and only counted in totals.</span>
      <select aria-label="Gender (optional)" value={value.gender} onChange={(e) => onChange({ ...value, gender: e.target.value })}>
        <option value="">Gender (optional)</option>
        {SELF_ID_GENDERS.map((g) => (
          <option key={g}>{g}</option>
        ))}
      </select>
      <select aria-label="Race or ethnicity (optional)" value={value.race} onChange={(e) => onChange({ ...value, race: e.target.value })}>
        <option value="">Race or ethnicity (optional)</option>
        {SELF_ID_RACES.map((r) => (
          <option key={r}>{r}</option>
        ))}
      </select>
    </fieldset>
  );
}
