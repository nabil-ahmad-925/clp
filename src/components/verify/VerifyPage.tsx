'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { longDay, verifyCode, type Verified } from '@/content/internship';
import s from './verify.module.css';

type State = { status: 'idle' | 'loading' } | { status: 'error'; message: string } | { status: 'ready'; v: Verified };
const CODE = /^CLP-[0-9A-F]{8}$/;

/** One evaluation's state as the record has it now. */
function evalLine(e: Verified['evals'][number]) {
  if (e.sentOn) return `Signed by the supervisor ${longDay(e.supervisorOn)} and the intern ${longDay(e.internOn)} · sent to the school ${longDay(e.sentOn)}`;
  if (e.internOn) return `Signed by the supervisor ${longDay(e.supervisorOn)} and the intern ${longDay(e.internOn)}`;
  if (e.supervisorOn) return `Signed by the supervisor ${longDay(e.supervisorOn)} · not yet by the intern`;
  return 'Not signed yet';
}

/**
 * Verify a document: a school types (or opens) the code printed on an internship evaluation copy and sees what CLP holds
 * for it now: the intern (first name, last initial), the partner, school, hours, and each evaluation's signatures.
 */
export default function VerifyPage() {
  const params = useSearchParams();
  const router = useRouter();
  const code = (params.get('code') ?? '').trim().toUpperCase();
  const [typed, setTyped] = useState(code);
  // The answer for the code it was asked about; anything else on screen follows from the code itself.
  const [answer, setAnswer] = useState<{ code: string; state: State } | null>(null);
  const valid = CODE.test(code);
  useEffect(() => {
    if (!valid) return;
    let live = true;
    verifyCode(code).then(
      (v) => live && setAnswer({ code, state: { status: 'ready', v } }),
      (err) => live && setAnswer({ code, state: { status: 'error', message: err instanceof Error ? err.message : 'Could not check the code. Try again.' } }),
    );
    return () => {
      live = false;
    };
  }, [code, valid]);
  const state: State = !code ? { status: 'idle' } : !valid ? { status: 'error', message: 'A code looks like CLP-1A2B3C4D. Check it against the copy.' } : answer?.code === code ? answer.state : { status: 'loading' };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    router.replace(`/verify/?code=${encodeURIComponent(typed.trim().toUpperCase())}`);
  };
  return (
    <div className={s.page} data-header-tone="dark">
      <div className={s.wrap}>
        <span className={s.kicker}>VERIFY</span>
        <h1 className={s.title}>Verify a Document</h1>
        <p className={s.sub}>Enter the code printed at the bottom of an internship evaluation from Compete Like Pros.</p>
        <form className={s.form} onSubmit={submit}>
          <input aria-label="Code" placeholder="CLP-1A2B3C4D" value={typed} onChange={(e) => setTyped(e.target.value)} maxLength={12} />
          <button type="submit">Check Code</button>
        </form>
        {state.status === 'loading' && (
          <div className={s.card} aria-busy="true" aria-label="Checking the code">
            <span className={s.bone} style={{ width: '35%' }} />
            <span className={s.bone} style={{ width: '70%' }} />
            <span className={s.bone} style={{ width: '55%' }} />
          </div>
        )}
        {state.status === 'error' && (
          <p className={s.note} role="alert">
            {state.message}
          </p>
        )}
        {state.status === 'ready' && <Result v={state.v} />}
      </div>
    </div>
  );
}

function Result({ v }: { v: Verified }) {
  return (
    <div className={s.card}>
      <div className={s.head}>
        <b>{`${v.what} · ${v.name}`}</b>
        <span className={s.chip}>On Record</span>
      </div>
      <dl className={s.kv}>
        <dt>Code</dt>
        <dd>{v.code}</dd>
        <dt>Role</dt>
        <dd>{`${v.role} · ${v.org}`}</dd>
        <dt>School</dt>
        <dd>{`${v.school} · ${v.credit}`}</dd>
        <dt>Hours</dt>
        <dd>{`${v.hoursDone} of ${v.hoursRequired} required`}</dd>
        {v.evals.map((e) => [<dt key={`${e.label}t`}>{e.label}</dt>, <dd key={`${e.label}d`}>{evalLine(e)}</dd>])}
      </dl>
      <p className={s.sub}>This is what Compete Like Pros holds today. If the copy you have says something different, contact the partner or hello@competelikepros.com.</p>
    </div>
  );
}
