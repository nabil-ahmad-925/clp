'use client';

import { useEffect, useState } from 'react';
import { PartnerApiError } from '@/content/partnerPages';
import { daysBetween, rateWords, rentFor, rentalDays, requestRental, type RentAsk } from '@/content/wsKinds';
import type { WsItem } from '@/content/wholesale';
import w from '../../wholesale.module.css';
import k from './kinds.module.css';

const usd = (n: number) => `$${n.toFixed(2)}`;
const today = () => new Date().toISOString().slice(0, 10);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const errorText = (err: unknown) => (err instanceof PartnerApiError ? err.message : 'Could not reach CLP. Try again.');

/** Rent It: the days, how many, pickup or delivery, what it costs and the deposit, then a request CLP confirms. */
export default function RentBox({ item }: { item: WsItem }) {
  const r = item.rental!;
  const [ask, setAsk] = useState<RentAsk>({ from: today(), to: today(), units: 1, how: r.pickup ? 'pickup' : 'deliver', setup: false, note: '', renter: { name: '', email: '', phone: '' } });
  const [free, setFree] = useState<{ day: string; free: number }[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<{ price: number; deposit: number } | null>(null);
  useEffect(() => {
    let live = true;
    rentalDays(item.id, ask.from).then((x) => live && setFree(x.days), () => live && setFree(null));
    return () => {
      live = false;
    };
  }, [item.id, ask.from]);
  const put = (patch: Partial<RentAsk>) => (setAsk({ ...ask, ...patch }), setError(''));
  const days = daysBetween(ask.from, ask.to);
  const cost = days ? rentFor(r, days) * ask.units + (ask.how === 'deliver' ? r.deliver : 0) + (ask.setup ? r.setup : 0) : 0;
  const least = free ? Math.min(...free.filter((x) => x.day >= ask.from && x.day <= ask.to).map((x) => x.free)) : null;
  const send = async () => {
    if (!days) return setError('Pick the first and last day.');
    if (least !== null && ask.units > least) return setError(least ? `Only ${least} free on those days.` : 'None free on those days. Pick other days.');
    if (!ask.renter.name.trim() || !EMAIL.test(ask.renter.email.trim())) return setError('Enter your name and a valid email so we can confirm it.');
    setBusy(true);
    try {
      const { request } = await requestRental(item.id, ask);
      setSent({ price: request.price, deposit: request.deposit });
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };
  if (sent)
    return (
      <div className={w.action}>
        <strong>Rental request sent</strong>
        <span className={w.fine}>We confirm the days by email. Rent and fees {usd(sent.price)}, deposit {usd(sent.deposit)}, refunded at return less any damage or loss.</span>
      </div>
    );
  return (
    <div className={w.step}>
      <span className={w.stepHead}>
        <strong>Rent It</strong>
      </span>
      <span className={w.fine}>{rateWords(r)} · {usd(r.deposit)} deposit per unit</span>
      <div className={w.fields}>
        <label className={w.field}>First day<input type="date" min={today()} value={ask.from} onChange={(e) => put({ from: e.target.value, ...(e.target.value > ask.to ? { to: e.target.value } : {}) })} /></label>
        <label className={w.field}>Last day<input type="date" min={ask.from} value={ask.to} onChange={(e) => put({ to: e.target.value })} /></label>
        <label className={w.field}>How many<input type="number" min={1} value={ask.units} onChange={(e) => put({ units: Math.max(1, Number(e.target.value) || 1) })} /></label>
        <label className={w.field}>
          Pickup or delivery
          <select className={k.select} value={ask.how} onChange={(e) => put({ how: e.target.value as RentAsk['how'] })}>
            {r.pickup && <option value="pickup">I’ll pick it up</option>}
            {r.deliver > 0 && <option value="deliver">Deliver it ({usd(r.deliver)})</option>}
          </select>
        </label>
      </div>
      {free && (
        <div className={k.strip} aria-label="Free each day">
          {free.slice(0, 21).map((x) => <span key={x.day} data-in={x.day >= ask.from && x.day <= ask.to} data-none={x.free === 0} title={`${x.day}: ${x.free} free`}>{Number(x.day.slice(8))}</span>)}
        </div>
      )}
      {r.setup > 0 && (
        <label className={k.tick}><input type="checkbox" checked={ask.setup} onChange={(e) => put({ setup: e.target.checked })} /> Set it up for me ({usd(r.setup)})</label>
      )}
      <div className={w.fields}>
        <label className={w.field}>Name<input value={ask.renter.name} maxLength={120} autoComplete="name" onChange={(e) => put({ renter: { ...ask.renter, name: e.target.value } })} /></label>
        <label className={w.field}>Email<input type="email" value={ask.renter.email} maxLength={160} autoComplete="email" onChange={(e) => put({ renter: { ...ask.renter, email: e.target.value } })} /></label>
        <label className={w.field}>Phone<input value={ask.renter.phone} maxLength={40} autoComplete="tel" onChange={(e) => put({ renter: { ...ask.renter, phone: e.target.value } })} /></label>
        <label className={w.field}>Note<input value={ask.note} maxLength={500} onChange={(e) => put({ note: e.target.value })} /></label>
      </div>
      <div className={w.action}>
        {days > 0 && <span className={w.fine}>{days} day{days === 1 ? '' : 's'} · {usd(cost)} rent and fees · {usd(r.deposit * ask.units)} deposit{least !== null ? ` · ${least} free on those days` : ''}</span>}
        {error && <span className={w.error} role="alert">{error}</span>}
        <span className={w.actionBtns}>
          <button type="button" className={w.primary} disabled={busy} onClick={() => void send()}>{busy ? 'Sending…' : 'Request to Rent'}</button>
        </span>
        <span className={w.fine}>{r.damage || 'Damage or loss is charged from the deposit.'} Photos are taken at pickup and return. Nothing is charged until we confirm.</span>
      </div>
    </div>
  );
}
