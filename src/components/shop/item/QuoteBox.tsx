'use client';

import w from '../wholesale.module.css';

/** The order box (the item page's): what's next, the checks, an error, the one button and the line under it. */
export default function QuoteBox({ next, checks, error, busy, label, ready, fine, send }: { next: string; checks: [string, string, string, string][]; error: string; busy: boolean; label: string; ready: boolean; fine: string; send: () => void }) {
  return (
    <div id="ws-quote" className={w.action}>
      {next && <span className={w.fine}>{next}</span>}
      {checks.map(([i, bg, t, d]) => (
        <span key={t} className={w.check}>
          <span style={{ background: bg }}>{i}</span>
          <span>
            <strong>{t}</strong>
            <span>{d}</span>
          </span>
        </span>
      ))}
      {error && (
        <span className={w.error} role="alert">
          {error}
        </span>
      )}
      <span className={w.actionBtns}>
        <button type="button" className={w.primary} disabled={busy || !ready} onClick={() => ready && send()}>
          {busy ? 'Sending…' : label}
        </button>
      </span>
      <span className={w.fine}>{fine}</span>
    </div>
  );
}
