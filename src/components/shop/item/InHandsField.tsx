import { isoDay } from '@/content/wsArrival';
import s from '../deliveryAddress.module.css';

/**
 * The in-hands date (the design's field beside the delivery address): the day the team needs everything, required to
 * send, today or later. Styled as one of the address's fields since it sits in the same grid.
 */
export default function InHandsField({ value, onChange, error }: { value: string; onChange: (iso: string) => void; error: string }) {
  return (
    <label className={`${s.field} ${s.pair}`}>
      In-hands date
      <input type="date" value={value} min={isoDay(new Date())} required aria-invalid={Boolean(error)} aria-label="In-hands date" onChange={(e) => onChange(e.target.value)} />
      {error && (
        <span className={s.error} role="alert">
          {error}
        </span>
      )}
    </label>
  );
}
