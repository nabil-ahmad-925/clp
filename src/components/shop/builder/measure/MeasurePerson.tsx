'use client';

import { fieldsOf, shown, unitOf } from '@/components/measure/engine';
import s from '@/components/measure/measure.module.css';
import { mDone, type MPerson, type MTeam } from '@/content/wsMeasure';

/**
 * One person on the team (the design's .mt-p): name and number, where they are (not sent, link sent, started, done,
 * standard size), a few of their values, and Enter or Edit, Send or Resend, Copy Link, Remove.
 */
const PILL: Record<MPerson['st'], [string, string]> = { done: ['Complete', s.sOk], std: ['Standard Size', s.sB], open: ['Started', s.sW], sent: ['Link Sent', ''], new: ['Not Sent', ''] };
const day = (iso?: string) => (iso ? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '');

function detail(t: MTeam, p: MPerson) {
  const signed = (v: number) => `${v > 0 ? '+' : ''}${v} in`;
  if (p.st === 'done' && t.mode === 'adj') return [`Size ${p.z}`, ...t.template.adj.filter((a) => p.adj?.[a.k]).map((a) => `${a.n.toLowerCase()} ${signed(p.adj[a.k])}`)].join(' · ');
  if (p.st === 'done') {
    const few = fieldsOf(t.template)
      .filter((f) => p.m?.[f.k] != null)
      .slice(0, 3)
      .map((f) => `${f.n} ${shown(p.m[f.k], f, t.unit)} ${unitOf(f, t.unit)}`);
    return [...few, t.template.fit && p.fit ? `${p.fit} fit` : ''].filter(Boolean).join(' · ');
  }
  if (p.st === 'std') return `Standard size ${p.z} · we’ll confirm before production`;
  if (p.st === 'open') return 'Opened the link · not finished';
  if (p.st === 'sent') return `Link sent ${day(p.sentAt)}${p.rem ? ` · reminded ${p.rem}×` : ''}`;
  return 'Link not sent yet';
}

type Props = { t: MTeam; p: MPerson; busy: boolean; edit: () => void; send: () => void; copy: () => void; remove: () => void };

export default function MeasurePerson({ t, p, busy, edit, send, copy, remove }: Props) {
  const [label, tone] = PILL[p.st];
  const email = /@/.test(p.c);
  return (
    <div className={s.p}>
      <div>
        <b>
          {p.n}
          {p.no ? ` · #${p.no}` : ''}
        </b>
        <span className={`${s.st} ${tone}`}>{label}</span>
        <span className={s.s}>
          {p.c || 'No email or phone'} · {detail(t, p)}
        </span>
      </div>
      {!t.locked && (
        <div className={s.a}>
          <button type="button" disabled={busy} onClick={edit}>
            {mDone(p) ? 'Edit' : 'Enter'}
          </button>
          {email && (
            <button type="button" disabled={busy} onClick={send}>
              {p.st === 'new' ? 'Send Link' : 'Resend'}
            </button>
          )}
          {!mDone(p) && (
            <button type="button" onClick={copy}>
              Copy Link
            </button>
          )}
          <button type="button" disabled={busy} aria-label={`Remove ${p.n}`} onClick={remove}>
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
