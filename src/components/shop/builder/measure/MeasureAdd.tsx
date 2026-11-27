'use client';

import { useRef, useState } from 'react';
import s from '@/components/measure/measure.module.css';
import type { MPersonIn } from '@/content/wsMeasure';

/** Adding someone (the design's .mt-add): name, number, email or mobile, checked before it's sent. */
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PHONE = /^[\d\s()+-]{7,}$/;

export default function MeasureAdd({ busy, add, problem }: { busy: boolean; add: (p: MPersonIn) => Promise<unknown>; problem: (m: string) => void }) {
  const [n, setN] = useState('');
  const [no, setNo] = useState('');
  const [c, setC] = useState('');
  const name = useRef<HTMLInputElement>(null);
  const go = async () => {
    if (!n.trim()) return problem('Add a name'), name.current?.focus();
    if (no && !/^\d{1,3}$/.test(no.trim())) return problem('The number is 0 to 999');
    if (c.trim() && !EMAIL.test(c.trim()) && !PHONE.test(c.trim())) return problem('Use an email or a mobile number');
    const ok = await add({ n: n.trim(), no: no.trim(), c: c.trim() });
    if (ok) {
      setN('');
      setNo('');
      setC('');
      name.current?.focus();
    }
  };
  return (
    <form className={s.add} onSubmit={(e) => (e.preventDefault(), void go())}>
      <input ref={name} placeholder="Name" aria-label="Name" maxLength={60} value={n} onChange={(e) => setN(e.target.value)} />
      <input placeholder="No." aria-label="Number" inputMode="numeric" maxLength={3} value={no} onChange={(e) => setNo(e.target.value)} />
      <input placeholder="Email or mobile" aria-label="Email or mobile" maxLength={80} value={c} onChange={(e) => setC(e.target.value)} />
      <button type="submit" disabled={busy}>
        Add
      </button>
    </form>
  );
}
