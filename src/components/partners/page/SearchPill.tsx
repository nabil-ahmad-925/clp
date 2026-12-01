import { LuSearch } from 'react-icons/lu';
import s from '../partnerPage.module.css';

type Props = { label: string; placeholder: string; value: string; onChange: (v: string) => void };

/** A filter bar's search (the listings' pill, a magnifier in it). */
export default function SearchPill({ label, placeholder, value, onChange }: Props) {
  return (
    <span className={s.searchPill}>
      <LuSearch aria-hidden />
      <input type="search" aria-label={label} placeholder={placeholder} value={value} maxLength={80} onChange={(e) => onChange(e.target.value)} />
    </span>
  );
}
