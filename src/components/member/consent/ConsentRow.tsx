import p from '../page.module.css';

/** One line of Contact & Consent: what it is, how it stands, and its switch. */
export default function ConsentRow({ title, detail, on, busy, disabled, onFlip }: { title: string; detail: string; on: boolean; busy?: boolean; disabled?: boolean; onFlip?: () => void }) {
  return (
    <div className={p.row}>
      <div className={p.rowText}>
        <b>{title}</b>
        <span>{detail}</span>
      </div>
      <button type="button" role="switch" aria-checked={on} aria-label={title} className={p.switch} disabled={disabled || busy} aria-busy={busy || undefined} onClick={onFlip} />
    </div>
  );
}
