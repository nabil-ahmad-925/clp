import s from '../people.module.css';

/** A list that couldn't load, with Try Again. */
export default function LoadError({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <div className={`${s.card} ${s.row}`}>
      <span className={`${s.error} ${s.spacer}`}>{error}</span>
      <button type="button" className={`${s.secondary} ${s.sm}`} onClick={onRetry}>
        Try Again
      </button>
    </div>
  );
}
