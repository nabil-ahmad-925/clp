'use client';

import { useState } from 'react';
import { saveTrust, type NilMember, type NilRules } from '@/content/programs';
import { dateWord } from '@/content/people';
import s from '../people.module.css';
import { useBusy } from './useBusy';

/**
 * NIL › Payouts: who is paid (per the NIL agreement: the athlete, a guardian for an under-18, or their LLC or agent),
 * whether their payout account is ready, and a minor's trust account where state law asks for one.
 */
export default function NilPayouts({ m, rules, onSaved }: { m: NilMember; rules: NilRules; onSaved: (m: NilMember) => void }) {
  const p = m.payee;
  return (
    <div className={s.grid2}>
      <section className={s.card}>
        <strong className={s.cardTitle}>Who Gets Paid</strong>
        {p ? (
          <>
            <div>
              <strong>{p.name}</strong>
              <div className={s.small}>
                {p.kind}
                {p.via ? ` · ${p.via}` : ''}
              </div>
            </div>
            <span className={`${s.pill} ${p.ready ? s.pillGreen : s.pillAmber}`}>{p.ready ? 'Payout Account Ready' : 'Payout Account Not Ready'}</span>
            {!p.ready && <p className={s.muted}>{p.why || 'CLP sets up a verified Stripe payout account with you before the first payout. Payments release only to a verified account.'}</p>}
          </>
        ) : (
          <p className={s.muted}>CLP confirms who is paid when you accept your first deal.</p>
        )}
        <p className={s.small}>{m.minor ? 'Earnings belong to your child. A CPA confirms how a minor’s income is reported.' : 'A W-9 is collected with your payout account. A 1099 is issued when required.'}</p>
      </section>
      {m.minor && <Trust m={m} rules={rules} onSaved={onSaved} />}
    </div>
  );
}

function Trust({ m, rules, onSaved }: { m: NilMember; rules: NilRules; onSaved: (m: NilMember) => void }) {
  const [editing, setEditing] = useState(!m.trustAcct);
  const [f, setF] = useState({ type: '', inst: '', last4: '', custodian: '', confirm: false });
  const { busy, error, run } = useBusy();
  const r = m.trustRule;
  return (
    <section className={s.card}>
      <strong className={s.cardTitle}>Trust Account</strong>
      {r ? <div className={s.note}>{r.pct ? `${r.name}: CLP deposits ${r.pct}% of each deal’s gross into your child’s blocked trust account before paying the rest.` : r.notice || `${r.name} has a trust rule for minors’ earnings.`}</div> : <p className={s.muted}>Your state doesn’t ask for a trust account today. You can still add one.</p>}
      {m.trustAcct && !editing ? (
        <>
          <span className={s.small}>
            {m.trustAcct.type} · {m.trustAcct.inst} ····{m.trustAcct.last4} · custodian {m.trustAcct.custodian} · added {dateWord(m.trustAcct.at)}
          </span>
          <div className={s.row}>
            <button type="button" className={`${s.secondary} ${s.sm}`} onClick={() => setEditing(true)}>
              Replace Account
            </button>
          </div>
        </>
      ) : (
        <>
          <label className={s.field}>
            Account Type
            <select className={s.input} value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}>
              <option value="">Choose one</option>
              {rules.trustAccountTypes.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <div className={s.grid2}>
            <label className={s.field}>
              Bank or Trust Company
              <input className={s.input} maxLength={120} value={f.inst} onChange={(e) => setF({ ...f, inst: e.target.value })} />
            </label>
            <label className={s.field}>
              Last 4 Digits Only
              <input className={s.input} inputMode="numeric" maxLength={4} value={f.last4} onChange={(e) => setF({ ...f, last4: e.target.value.replace(/\D/g, '') })} />
            </label>
          </div>
          <label className={s.field}>
            Custodian or Trustee
            <input className={s.input} maxLength={120} value={f.custodian} onChange={(e) => setF({ ...f, custodian: e.target.value })} />
          </label>
          <label className={s.row}>
            <input type="checkbox" checked={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.checked })} />
            <span>It’s a blocked trust or custodial account in my child’s name</span>
          </label>
          <div className={s.row}>
            <button type="button" className={`${s.primary} ${s.sm}`} disabled={busy} onClick={() => run(async () => (onSaved((await saveTrust(m, f)).member), setEditing(false)))}>
              {busy ? 'Saving…' : 'Save Trust Account'}
            </button>
            {m.trustAcct && (
              <button type="button" className={`${s.secondary} ${s.sm}`} disabled={busy} onClick={() => setEditing(false)}>
                Cancel
              </button>
            )}
          </div>
        </>
      )}
      <span className={s.small}>CLP keeps only the last 4 digits.</span>
      {error && <div className={s.error}>{error}</div>}
    </section>
  );
}
