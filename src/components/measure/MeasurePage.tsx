'use client';

import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchForm, sendForm, type MForm, type MFormState, type MLink } from '@/content/wsMeasure';
import MeasureForm from './MeasureForm';
import s from './measure.module.css';
import { useMeasureForm } from './useMeasureForm';

/**
 * A person's private measurement link (no account; the design's #mt19): their first name, the item, the deadline, and
 * the form. Their coach only sees that they're done; the maker gets their first name and numbers.
 */
type State = MFormState | { status: 'loading' } | { status: 'error'; message: string };
const message = (err: unknown) => (err instanceof Error ? err.message : 'Something went wrong. Please try again.');
const day = (iso: string) => (iso ? new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : '');

function Filled({ link, form, saved }: { link: MLink; form: MForm; saved: (st: string, z: string) => void }) {
  const f = useMeasureForm(form.template, form.mode, form, form.unit);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const send = async () => {
    const r = f.attempt();
    if (!r.ok) {
      setError(Object.keys(r.e).length ? '' : 'Please double-check the highlighted notes, then send again.');
      document.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]')?.scrollIntoView({ block: 'center' });
      return;
    }
    setBusy(true);
    setError('');
    try {
      const x = await sendForm(link, r.entry);
      saved(x.status, x.z);
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <MeasureForm form={f} />
      {!f.guide && (
        <button type="button" className={s.go} disabled={busy} onClick={() => void send()}>
          {busy ? 'Sending…' : f.ack ? 'Send Anyway' : 'Send My Measurements'}
        </button>
      )}
      {error && (
        <p className={s.er} role="alert">
          {error}
        </p>
      )}
    </>
  );
}

function Skeleton() {
  return (
    <div className={s.f} aria-busy="true" aria-label="Loading your form">
      <div className={s.bone} style={{ height: 28, width: '70%' }} />
      <div className={s.bone} style={{ height: 40 }} />
      <div className={s.bone} style={{ height: 120 }} />
      <div className={s.bone} style={{ height: 120 }} />
    </div>
  );
}

export default function MeasurePage() {
  const q = useSearchParams();
  const link = useMemo<MLink>(() => ({ id: q.get('id') ?? '', p: q.get('p') ?? '', t: q.get('t') ?? '' }), [q]);
  const [state, setState] = useState<State>({ status: 'loading' });
  const [done, setDone] = useState('');
  const load = useCallback(async () => {
    try {
      setState(await fetchForm(link));
    } catch (err) {
      setState({ status: 'error', message: message(err) });
    }
  }, [link]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads the person's form on open
    void load();
  }, [load]);
  const form = state.status === 'ready' ? state.form : null;
  const thing = form ? form.itemName.replace(/^Custom /, '').toLowerCase() : '';
  return (
    <div className={s.page} data-header-tone="dark">
      <div className={s.ph}>
        <div className={s.pb}>
          <b>CLP</b>
          <span>MEASUREMENTS</span>
        </div>
        <div className={s.pc}>
          {state.status === 'loading' && <Skeleton />}
          {state.status === 'invalid' && <p>This link doesn’t work. Ask your coach for a new one.</p>}
          {state.status === 'error' && (
            <p role="alert">
              {state.message}{' '}
              <button type="button" className={s.link} onClick={() => void load()}>
                Try Again
              </button>
            </p>
          )}
          {form && (
            <>
              <h1>
                Hi {form.first}, measure for your {thing}
              </h1>
              <p>
                Due {day(form.due)}
                {form.no ? ` · #${form.no}` : ''}. Takes about 5 minutes. Your coach only sees that you’re done, the maker gets your first name and numbers.
              </p>
              {done ? (
                <div className={s.ok} role="status">
                  {done}
                </div>
              ) : form.locked ? (
                <div className={s.ok}>Your coach has locked the measurements. Ask them to unlock them if something needs to change.</div>
              ) : (
                <>
                  {['done', 'std'].includes(form.status) && <p className={s.note}>You already sent your measurements. Sending again replaces them.</p>}
                  <Filled link={link} form={form} saved={(st, z) => setDone(st === 'std' ? `Thank you. We have standard size ${z} for you and will confirm it before production.` : `Thank you, ${form.first}. Your measurements are in${z ? ` (about a size ${z})` : ''}.`)} />
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
