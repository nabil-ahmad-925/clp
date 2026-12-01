'use client';

import { useEffect, useState, type ReactNode } from 'react';
import p from './page.module.css';

/** A page's title, its one line and its main button (the design's page header). */
export function PageHead({ title, sub, action }: { title: string; sub: string; action?: ReactNode }) {
  return (
    <header className={p.head}>
      <div>
        <h1>{title}</h1>
        <p>{sub}</p>
      </div>
      {action}
    </header>
  );
}

/** Rows of grey blocks while a card loads (never a blank card or "Loading…"). */
export function SkeletonRows({ rows = 3 }: { rows?: number }) {
  return (
    <div aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className={p.row}>
          <div className={p.rowText} style={{ flex: 1 }}>
            <span className={p.skel} style={{ width: '40%' }} />
            <span className={p.skel} style={{ width: '65%', height: 11 }} />
          </div>
          <span className={p.skel} style={{ width: 40, height: 22 }} />
        </div>
      ))}
    </div>
  );
}

/** A load that failed, with Try Again. */
export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className={p.error} role="alert">
      <span>{message}</span>
      <button type="button" className={p.pill} onClick={onRetry}>
        Try Again
      </button>
    </div>
  );
}

/** A short message at the bottom of the page that goes away after a few seconds. */
export function useToast() {
  const [text, setText] = useState('');
  useEffect(() => {
    if (!text) return;
    const t = setTimeout(() => setText(''), 3200);
    return () => clearTimeout(t);
  }, [text]);
  const node = text ? (
    <div className={p.toast} role="status">
      {text}
    </div>
  ) : null;
  return { show: setText, node };
}

/** A status pill in the API's words and colour. */
export function StatusPill({ label, tone }: { label: string; tone: 'green' | 'gold' | 'red' | 'grey' }) {
  return <span className={`${p.pill} ${tone === 'grey' ? '' : p[tone]}`}>{label}</span>;
}

/** Show More under a paged list: the next page, or why it failed. */
export function ShowMore({ next, loading, error, onMore }: { next: string | null; loading: boolean; error: string; onMore: () => void }) {
  if (!next && !error) return null;
  return (
    <div className={p.more}>
      {error && <span className={p.muted}>{error} </span>}
      {next && (
        <button type="button" className={p.pill} onClick={onMore} disabled={loading} aria-busy={loading || undefined}>
          Show More
        </button>
      )}
    </div>
  );
}
