/* eslint-disable @next/next/no-img-element -- the partner's logo (their own upload), shown as it is. */
import s from './people.module.css';

/** A partner's logo, or its initials on its colour. */
export default function Crest({ name, logo, color, mono, size = 44 }: { name: string; logo: string; color: string; mono: string; size?: number }) {
  return (
    <span className={s.crest} style={{ width: size, height: size, background: logo ? '#fff' : color || '#111' }} aria-hidden>
      {logo ? <img src={logo} alt="" /> : mono || name.slice(0, 2).toUpperCase()}
    </span>
  );
}
