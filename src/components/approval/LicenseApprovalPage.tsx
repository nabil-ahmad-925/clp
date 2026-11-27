'use client';

import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { answerApproval, fetchApproval, type Approval, type ApprovalState } from '@/content/licenseApproval';
import f from '../forwarder/forwarder.module.css';
import s from '../track/track.module.css';

/**
 * An art owner's link from Compete Like Pros (no account; the design's licart Approvals): the design using their art,
 * for whom, and their answer: approve it, or ask for changes with a note. Production waits for their approval.
 */
type State = ApprovalState | { status: 'loading' } | { status: 'error'; message: string };
const message = (err: unknown) => (err instanceof Error ? err.message : 'Something went wrong. Please try again.');
const day = (iso: string) => (iso ? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '');
const WORDS: Record<Approval['status'], string> = { waiting: 'Waiting for your approval', approved: 'Approved', changes: 'Changes asked' };

export default function LicenseApprovalPage() {
  const params = useSearchParams();
  const link = useMemo(() => ({ id: params.get('id') ?? '', t: params.get('t') ?? '' }), [params]);
  const [state, setState] = useState<State>({ status: 'loading' });
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const load = useCallback(async () => {
    try {
      setState(await fetchApproval(link));
    } catch (err) {
      setState({ status: 'error', message: message(err) });
    }
  }, [link]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads the link's design on open
    void load();
  }, [load]);
  const answer = async (decision: 'approve' | 'changes') => {
    if (decision === 'changes' && !note.trim()) return setError('Say what should change.');
    setBusy(true);
    setError('');
    try {
      setState({ status: 'ready', approval: await answerApproval(link, decision, note.trim()) });
      setDone(decision === 'approve' ? 'Thank you. The design is approved and production can go ahead.' : 'Thank you. We’ll make the changes and send you the new design.');
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  };
  const a = state.status === 'ready' ? state.approval : null;
  return (
    <div className={s.page} data-header-tone="dark">
      <div className={s.wrap}>
        <span className={s.kicker}>DESIGN APPROVAL</span>
        <h1 className={s.title}>{a ? a.artName : 'Compete Like Pros Design'}</h1>
        {state.status === 'loading' && <p className={s.sub}>Loading the design…</p>}
        {state.status === 'invalid' && <p className={s.note}>This link doesn’t work. Ask Compete Like Pros for a new one.</p>}
        {state.status === 'error' && (
          <p className={s.note} role="alert">
            {state.message}{' '}
            <button type="button" className={f.link} onClick={() => void load()}>
              Try Again
            </button>
          </p>
        )}
        {a && (
          <>
            <p className={s.sub}>
              {a.partner || 'A Compete Like Pros customer'} would like to use your art on {a.itemName}. {WORDS[a.status]}.
            </p>
            {a.mockup && (
              // eslint-disable-next-line @next/next/no-img-element -- the design's own picture
              <img src={a.mockup} alt={`The design on ${a.itemName}`} style={{ display: 'block', width: '100%', maxWidth: 520, margin: '16px 0', borderRadius: 12, background: '#F4F3F0' }} />
            )}
            <dl className={f.rows}>
              <div>
                <dt>Your art</dt>
                <dd>{a.artName}</dd>
              </div>
              <div>
                <dt>Product</dt>
                <dd>{a.itemName}</dd>
              </div>
              <div>
                <dt>For</dt>
                <dd>{a.partner || '—'}</dd>
              </div>
              <div>
                <dt>Request</dt>
                <dd>
                  {a.ref} · sent {day(a.createdAt)}
                </dd>
              </div>
              {a.note && (
                <div>
                  <dt>Your note</dt>
                  <dd>{a.note}</dd>
                </div>
              )}
            </dl>
            {done && (
              <p className={f.done} role="status">
                {done}
              </p>
            )}
            {a.status !== 'approved' && (
              <div className={f.box}>
                <label className={f.field}>
                  <span className={f.label}>Changes you’d like (only if you ask for changes)</span>
                  <textarea rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
                </label>
                {error && (
                  <p className={f.error} role="alert">
                    {error}
                  </p>
                )}
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button type="button" className={f.dark} disabled={busy} onClick={() => void answer('approve')}>
                    Approve the Design
                  </button>
                  <button type="button" className={f.link} disabled={busy} onClick={() => void answer('changes')}>
                    Ask for Changes
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
